from dataclasses import dataclass
from typing import Any, Optional

import httpx
from loguru import logger

from open_notebook.authentication.identity import ExternalIdentityLoginService
from open_notebook.authentication.service import AuthResult, AuthService
from open_notebook.exceptions import AuthenticationError, ExternalServiceError


@dataclass(frozen=True)
class GitHubIdentityClaims:
    subject: str
    email: str
    name: str

    @property
    def email_is_authoritative(self) -> bool:
        return True


class GitHubOAuthClient:
    def __init__(self, client_id: str, client_secret: str) -> None:
        self.client_id = client_id
        self.client_secret = client_secret

    async def get_identity(
        self,
        code: str,
        redirect_uri: str,
        code_verifier: str,
    ) -> GitHubIdentityClaims:
        access_token = await self._exchange_code(code, redirect_uri, code_verifier)
        profile, emails = await self._get_profile(access_token)
        email = self._primary_verified_email(emails)
        subject = str(profile.get("id") or "").strip()
        if not subject or not email:
            raise AuthenticationError(
                "GitHub account must have a verified email address"
            )
        name = self._display_name(profile, email)
        return GitHubIdentityClaims(subject=subject, email=email, name=name)

    async def _exchange_code(
        self,
        code: str,
        redirect_uri: str,
        code_verifier: str,
    ) -> str:
        response = await self._request(
            "POST",
            "https://github.com/login/oauth/access_token",
            data={
                "client_id": self.client_id,
                "client_secret": self.client_secret,
                "code": code,
                "redirect_uri": redirect_uri,
                "code_verifier": code_verifier,
            },
            headers={"Accept": "application/json"},
        )
        payload = self._json(response)
        token = str(payload.get("access_token") or "").strip()
        if not token:
            raise AuthenticationError("GitHub authorization was not accepted")
        return token

    async def _get_profile(
        self,
        access_token: str,
    ) -> tuple[dict[str, Any], list[dict[str, Any]]]:
        headers = {
            "Accept": "application/vnd.github+json",
            "Authorization": f"Bearer {access_token}",
            "X-GitHub-Api-Version": "2026-03-10",
        }
        profile_response, emails_response = await self._request_pair(
            "https://api.github.com/user",
            "https://api.github.com/user/emails",
            headers,
        )
        profile = self._json(profile_response)
        emails = self._json(emails_response)
        if not isinstance(profile, dict) or not isinstance(emails, list):
            raise ExternalServiceError("GitHub returned an invalid account response")
        return profile, [email for email in emails if isinstance(email, dict)]

    async def _request_pair(
        self,
        profile_url: str,
        emails_url: str,
        headers: dict[str, str],
    ) -> tuple[httpx.Response, httpx.Response]:
        async with httpx.AsyncClient(timeout=10.0) as client:
            try:
                profile_response, emails_response = await client.get(
                    profile_url,
                    headers=headers,
                ), await client.get(
                    emails_url,
                    headers=headers,
                )
                profile_response.raise_for_status()
                emails_response.raise_for_status()
                return profile_response, emails_response
            except httpx.HTTPStatusError as error:
                logger.warning(
                    "GitHub profile request failed with status {}",
                    error.response.status_code,
                )
                raise AuthenticationError(
                    "GitHub authorization was not accepted"
                ) from error
            except httpx.HTTPError as error:
                raise ExternalServiceError(
                    "GitHub identity service is unavailable"
                ) from error

    async def _request(
        self,
        method: str,
        url: str,
        *,
        data: dict[str, str],
        headers: dict[str, str],
    ) -> httpx.Response:
        async with httpx.AsyncClient(timeout=10.0) as client:
            try:
                response = await client.request(
                    method,
                    url,
                    data=data,
                    headers=headers,
                )
                response.raise_for_status()
                return response
            except httpx.HTTPStatusError as error:
                logger.warning(
                    "GitHub OAuth token exchange failed with status {}",
                    error.response.status_code,
                )
                raise AuthenticationError(
                    "GitHub authorization was not accepted"
                ) from error
            except httpx.HTTPError as error:
                raise ExternalServiceError(
                    "GitHub identity service is unavailable"
                ) from error

    def _json(self, response: httpx.Response) -> Any:
        try:
            return response.json()
        except ValueError as error:
            raise ExternalServiceError(
                "GitHub identity service returned an invalid response"
            ) from error

    def _primary_verified_email(self, emails: list[dict[str, Any]]) -> str:
        verified_emails = [
            str(item.get("email") or "").strip().lower()
            for item in emails
            if item.get("verified") is True and item.get("email")
        ]
        primary = next(
            (
                str(item.get("email") or "").strip().lower()
                for item in emails
                if item.get("verified") is True
                and item.get("primary") is True
                and item.get("email")
            ),
            "",
        )
        return primary or next(iter(verified_emails), "")

    def _display_name(self, profile: dict[str, Any], email: str) -> str:
        name = " ".join(str(profile.get("name") or "").strip().split())
        login = " ".join(str(profile.get("login") or "").strip().split())
        fallback = email.split("@", 1)[0].replace(".", " ").replace("-", " ")
        return (name or login or fallback)[:80]


class GitHubAuthService:
    provider = "github"

    def __init__(
        self,
        client_id: str,
        client_secret: str,
        auth_service: Optional[AuthService] = None,
        oauth_client: Optional[GitHubOAuthClient] = None,
    ) -> None:
        self.oauth_client = oauth_client or GitHubOAuthClient(client_id, client_secret)
        self.identity_login = ExternalIdentityLoginService(
            self.provider,
            auth_service,
        )

    async def login(
        self,
        code: str,
        redirect_uri: str,
        code_verifier: str,
    ) -> AuthResult:
        claims = await self.oauth_client.get_identity(
            code,
            redirect_uri,
            code_verifier,
        )
        return await self.identity_login.login(claims)
