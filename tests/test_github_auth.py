from open_notebook.authentication.github import (
    GitHubIdentityClaims,
    GitHubOAuthClient,
)


def test_github_identity_claims_have_an_authoritative_email():
    claims = GitHubIdentityClaims(
        subject="123",
        email="person@example.com",
        name="Person",
    )

    assert claims.email_is_authoritative is True


def test_github_identity_prefers_a_verified_primary_email():
    client = GitHubOAuthClient("client-id", "client-secret")
    emails = [
        {"email": "secondary@example.com", "verified": True, "primary": False},
        {"email": "primary@example.com", "verified": True, "primary": True},
    ]

    assert client._primary_verified_email(emails) == "primary@example.com"


def test_github_identity_rejects_unverified_emails():
    client = GitHubOAuthClient("client-id", "client-secret")

    assert client._primary_verified_email(
        [{"email": "person@example.com", "verified": False, "primary": True}]
    ) == ""
