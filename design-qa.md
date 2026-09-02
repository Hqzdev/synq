# Design QA

## Comparison Target

- Source visual truth: `/var/folders/yb/rjltyvqj4r53lq1zg_s081fc0000gn/T/codex-clipboard-506c88f7-206d-481a-9abc-c00608d01c8e.png`
- Implementation screenshot: unavailable
- Source pixels: 564 × 118
- Implementation pixels: unavailable
- CSS viewport: unavailable
- Density normalization: unavailable
- State: dark notebook topbar with a long notebook title, Create summary CTA, and notebook actions trigger

## Full-view Comparison Evidence

The source image is available, but the rendered implementation could not be captured. The in-app browser runtime exits before connecting because the workspace writable root contains an iCloud symlink component.

## Focused Region Comparison Evidence

No focused comparison was possible because there is no browser-rendered implementation screenshot.

## Findings

- [P1] Browser-rendered visual validation is unavailable
  - Location: notebook topbar
  - Evidence: the source measures 564 × 118 pixels; no implementation capture exists.
  - Impact: typography, spacing, responsive truncation, color, shadow, and interaction-state fidelity cannot be verified visually.
  - Fix: capture the notebook route at the matching dark state and viewport through an approved browser fallback, then compare both images together.

## Required Fidelity Surfaces

- Fonts and typography: blocked pending implementation capture.
- Spacing and layout rhythm: blocked pending implementation capture.
- Colors and visual tokens: blocked pending implementation capture.
- Image quality and asset fidelity: no new image assets were introduced; rendered fidelity remains unverified.
- Copy and content: code and tests confirm the Create summary label and full notebook title remain available; rendered fidelity remains unverified.

## Primary Interactions

- Automated test passed for opening the summary dialog.
- Automated test passed for keeping notebook actions separate from the summary CTA.
- Automated test passed for preserving the full title while entering edit mode.
- Browser hover, focus, open-menu, and responsive states were not tested.

## Console Errors

Not checked because the in-app browser could not start.

## Comparison History

No visual iteration was possible. The implementation was updated from the supplied critique, but no post-fix browser evidence exists.

## Implementation Checklist

- Capture the notebook topbar in dark mode at the matching viewport.
- Test summary CTA hover, focus, active, and click states.
- Test notebook actions trigger hover, open, and keyboard states.
- Verify long-title truncation and tooltip behavior at desktop and mobile widths.
- Compare source and implementation in one combined visual input.

final result: blocked

---

# Design QA: Vercel-inspired authentication

## Comparison Target

- Source visual truth: \`/var/folders/yb/rjltyvqj4r53lq1zg_s081fc0000gn/T/codex-clipboard-7d68a9a2-2498-448d-8e9f-78aad2b29877.png\` and \`/var/folders/yb/rjltyvqj4r53lq1zg_s081fc0000gn/T/codex-clipboard-b9f74ba4-02f5-49fa-b146-5e6c185a1100.png\`
- Implementation screenshot: Codex in-app Browser capture of \`http://localhost:3000/login\`, tab 2
- Desktop viewport: 1117 × 896 CSS pixels at device pixel ratio 2
- Mobile viewport: 390 × 844 CSS pixels at device pixel ratio 2
- Source pixels: 4832 × 2756, displayed reference normalized to 2048 × 1168
- Density normalization: compared by CSS layout proportions, excluding browser chrome
- State: empty email step for login, password step after a valid email, and initial registration form

## Full-view Comparison Evidence

The implementation preserves the reference composition: a full-height neutral surface, compact top navigation, centered narrow login content, minimal borders, and a restrained footer. Registration uses the distinct bordered card from the second reference. SYNQ branding and the supported authentication methods intentionally replace Vercel branding and unsupported provider controls.

## Focused Region Comparison Evidence

The centered title, 304-pixel form column, input/button rhythm, header action, registration card, and footer were checked against the supplied reference images. No focused crop was required because the target contains no photographic or illustrative assets. The SYNQ logo is the existing product asset and provider actions use the official Google and GitHub marks.

## Findings

No actionable P0, P1, or P2 findings.

## Required Fidelity Surfaces

- Fonts and typography: existing Geist font tokens retain the reference's compact sans-serif hierarchy; headings, fields, labels, and footer remain legible at desktop and mobile widths.
- Spacing and layout rhythm: the login flow is centered without a card, while registration uses a thin 12-pixel-radius card; no overlap or clipping appeared at 390-pixel mobile width.
- Colors and visual tokens: the light token set follows the white, neutral, black-action reference; the inspected dark mode is an intentionally equivalent neutral inversion.
- Image quality and asset fidelity: no new imagery was required. Existing SYNQ branding is sharp and no custom CSS or SVG artwork replaces a reference asset.
- Copy and content: Vercel-specific copy, providers, testimonials, and legal links are replaced by coherent SYNQ copy and the existing Privacy route.
- States and interactions: email advances locally to password while retaining its value; the email summary returns to the first step; registration fields are all directly available; loading, disabled, error, and password-visibility states remain implemented.
- Accessibility: controls retain labels, visible focus rules, semantic buttons and links, password disclosure state, and practical 40-pixel mobile targets.

## Primary Interactions

- Verified email entry and the transition to the password step in the browser.
- Verified the retained email/back action in component tests.
- Verified immediate registration fields, password mismatch validation, and valid registration submission in component tests.
- Checked the browser console: no errors.

## Comparison History

- Pass 1: replaced the former two-column onboarding layout with the centered Vercel-inspired layout, then captured desktop and 390-pixel mobile renders. No P0/P1/P2 visual issues were found.
- Pass 2: verified the official Google button in filled-black “Continue with Google” mode. Browsers with an active Google account may render a Google-controlled personalized account variant; the surrounding layout and dark-mode contrast passed.
- Pass 3: added a native GitHub sign-in action. It is visible on login and registration at the same 304-pixel width, with an accessible label, compact GitHub icon, high-contrast dark-mode treatment, and the email divider following both providers on registration.
- Pass 4: replaced the provider-rendered Google account tile with a custom SYNQ Google button. The button uses the official Google mark, matches the GitHub control's spacing and contrast, and the server-side OAuth start endpoint returns a verified redirect response without completing account authorization.
- Pass 5: placed Google and GitHub before email on the login screen. The inspected accessibility tree confirms the order Google, GitHub, neutral “or continue with email” divider, then the email form. Both provider buttons use the same light treatment in light mode.
- Pass 6: added an immediate social-redirect loading state. The selected provider action and the email action expose a spinner and redirect label while all login actions are disabled; component coverage verifies the email action state.

## Implementation Checklist

- [x] Centered login and card-based registration layouts
- [x] Two-step email/password login
- [x] Direct registration form
- [x] Optional custom Google redirect action
- [x] Light and dark token variants
- [x] Desktop and mobile browser checks
- [x] Lint, focused tests, and production build

## Follow-up Polish

- [P3] Add screenshots from a light-preference browser profile if a future visual-regression suite is introduced.

final result: passed
# Design QA: Modular notebook workspace

## Evidence

- Source visual truth: `/var/folders/yb/rjltyvqj4r53lq1zg_s081fc0000gn/T/codex-clipboard-e6c49733-a60f-4d15-a149-e302c37b53da.png`
- Source detail reference: `/var/folders/yb/rjltyvqj4r53lq1zg_s081fc0000gn/T/codex-clipboard-d224e86f-207e-402a-b9b8-4aff3dee154a.png`
- Implementation URL: `http://localhost:3000/notebooks`
- Implementation screenshot: unavailable
- Intended viewport: desktop 2048 × 1092 CSS pixels, tablet 1024 × 900 CSS pixels, mobile 390 × 844 CSS pixels
- Source pixels: 4832 × 2576, displayed reference normalized to 2048 × 1092
- Implementation pixels and density: unavailable
- State: default notebook layout with Research note, Sources, and Ask SYNQ windows

## Findings

- [P0] Browser-rendered comparison is unavailable
  - Location: Codex in-app Browser bootstrap
  - Evidence: the Browser runtime exits before opening the local URL because the configured writable workspace root contains a symlink component. No implementation screenshot can be captured from the required browser surface.
  - Impact: layout, typography, overflow, touch behavior, dark mode, and responsive fidelity cannot be certified from rendered evidence.
  - Fix: reopen the project from its physical path or use a workspace root without symlink components, then capture desktop, tablet, and mobile states and compare them with the source visuals in a combined comparison input.

## Required Fidelity Surfaces

- Fonts and typography: code uses the existing SYNQ Geist tokens; rendered comparison remains blocked.
- Spacing and layout rhythm: the implementation uses the existing workspace spacing, line, radius, and surface tokens; rendered comparison remains blocked.
- Colors and visual tokens: the implementation uses existing violet, rose, orange, surface, line, and muted tokens; rendered comparison remains blocked.
- Image quality and asset fidelity: the target contains no new photographic or illustrative assets. Icons use the existing Lucide wrapper. Rendered comparison remains blocked.
- Copy and content: window names, toolbar commands, and menu actions are localized across all 14 active locales.
- Responsiveness: desktop 2×4 grid and mobile horizontal tabs are implemented; browser evidence remains blocked.

## Full-view Comparison Evidence

The source visual is available, but no browser-rendered implementation screenshot could be captured. A valid combined comparison input could not be produced.

## Focused Region Comparison Evidence

Not performed because the required implementation screenshot is unavailable. The first focused regions on retry should be the six-dot drag handle, the three-dot menu, the four corner resize handles, and the fixed add button.

## Comparison History

- Pass 1: blocked before comparison. No visual fixes were made from screenshot evidence.

## Primary Interactions Requiring Browser Retry

- Drag only from the six-dot handle
- Resize from all four corner handles
- Duplicate, Cut, Copy, Paste, and Delete with Undo
- Auto-fit on and off
- Mosaic, Focus selected, and Reset default
- Desktop, tablet touch, mobile tabs, and dark mode
- Console errors during save success and save failure

## Implementation Checklist

- Reopen the repository through a non-symlink workspace root.
- Capture the default desktop state at 2048 × 1092.
- Capture tablet and mobile states.
- Compare each capture with the source in a combined visual input.
- Fix any P0/P1/P2 findings and repeat the comparison.

## Addendum: Research note open and write flow

- Source visual truth: `/var/folders/yb/rjltyvqj4r53lq1zg_s081fc0000gn/T/codex-clipboard-f8a2beef-a047-4862-8e77-7cdb1b765707.png`
- Source pixels: 4832 × 2576, desktop dark-mode notebook state
- Implementation URL: `http://localhost:3000/notebooks/[id]`
- Implementation screenshot: unavailable
- State: Research note window with an existing notebook and inline editor
- Functional evidence: 10 focused tests pass across `ResearchNotePanel` and `NoteEditorDialog`; production build passes in a clean temporary path.
- Browser evidence: blocked by the same writable-root symlink failure documented above.
- Focused comparison: unavailable; required retry regions are the visible note selector, Save state, Write Note action, empty state, and editor toolbar.
- Typography, spacing, colors, assets, and copy remain grounded in existing workspace tokens and icon components, but rendered fidelity cannot be certified.

final result: blocked
