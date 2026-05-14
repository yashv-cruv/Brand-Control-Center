# Storybook Story Plan — `common/partial`

Story path convention: `stories/components/Partial/<Folder>/<Component>.stories.tsx`
Title convention: `Components/Partial/<Folder>/<ComponentName>`

Legend: ⬜ pending · 🔄 in progress · ✅ done · ⛔ skip

---

## Phase 1 — Root Partials (pure, zero API/mock deps)

| #   | Component                | Source                       | Variants                                                             | Status |
| --- | ------------------------ | ---------------------------- | -------------------------------------------------------------------- | ------ |
| 1   | `CommonDesc`             | `CommonDesc.tsx`             | All 8 colors; long text                                              | ⬜     |
| 2   | `CommonEmptyState`       | `CommonEmptyState.tsx`       | No icon; icon 2x/3x/4x; with subtitle; with action                   | ✅     |
| 3   | `CommonNoResult`         | `CommonNoResult.tsx`         | With/without background; icon sizes; `isShown=false`                 | ✅     |
| 4   | `ExpandableText`         | `ExpandableText.tsx`         | Short (no clamp); long (clamped); expanded; URLs as links; inClipit  | ⬜     |
| 5   | `Stats`                  | `Stats.tsx`                  | Label-first; value-first; with separator; showIcon; partial/all keys | ⬜     |
| 6   | `TableCellTitleWithLink` | `TableCellTitleWithLink.tsx` | Plain; link-only; tooltip-only; tooltip+link; truncated              | ⬜     |
| 7   | `TableCellWithAvatar`    | `TableCellWithAvatar.tsx`    | No avatar; user/community/group fallback; with subtitle; truncated   | ⬜     |
| 8   | `CommonAvatarTeam`       | `CommonAvatarTeam.tsx`       | Queued kind; History kind; alignment end                             | ⬜     |
| 9   | `UnsupportedMobileView`  | `UnsupportedMobileView.tsx`  | Default (single state)                                               | ⬜     |
| 10  | `SanitizedInput`         | `SanitizedInput.tsx`         | Default; with value; disabled                                        | ⬜     |

---

## Phase 2 — Subfolder Cards & Atoms (static data, no API)

### CommunityGroup

| #   | Component       | Source                             | Variants                           | Status |
| --- | --------------- | ---------------------------------- | ---------------------------------- | ------ |
| 11  | `CommunityCard` | `CommunityGroup/CommunityCard.tsx` | With image; no image; with actions | ⬜     |
| 12  | `GroupCard`     | `CommunityGroup/GroupCard.tsx`     | With image; no image; with actions | ⬜     |

### CommunityGroupInfoCard (root)

| #   | Component                | Source                       | Variants                                    | Status |
| --- | ------------------------ | ---------------------------- | ------------------------------------------- | ------ |
| 13  | `CommunityGroupInfoCard` | `CommunityGroupInfoCard.tsx` | Size md; size lg; with/without privacy info | ⬜     |

### Linkouts

| #   | Component   | Source                   | Variants                     | Status |
| --- | ----------- | ------------------------ | ---------------------------- | ------ |
| 14  | `CtaButton` | `Linkouts/CtaButton.tsx` | Default; disabled            | ⬜     |
| 15  | `LinkItem`  | `Linkouts/LinkItem.tsx`  | With icon; no icon; long URL | ⬜     |

### PostTile

| #   | Component         | Source                                 | Variants                          | Status |
| --- | ----------------- | -------------------------------------- | --------------------------------- | ------ |
| 16  | `PostTileWrapper` | `PostTile/PostTileWrapper.tsx`         | Image post; text post; video post | ⬜     |
| 17  | `StatusTag`       | `PostTile/Overlays/StatusTag.tsx`      | All status values                 | ⬜     |
| 18  | `ViralScores`     | `PostTile/Overlays/ViralScores.tsx`    | Low/mid/high score                | ⬜     |
| 19  | `ProfileDetails`  | `PostTile/Overlays/ProfileDetails.tsx` | With avatar; no avatar            | ⬜     |

### SidebarComponents

| #   | Component   | Source                            | Variants        | Status |
| --- | ----------- | --------------------------------- | --------------- | ------ |
| 20  | `EmbedCard` | `SidebarComponents/EmbedCard.tsx` | Default; active | ⬜     |

### Sponsorship atoms

| #   | Component             | Source                                        | Variants                     | Status |
| --- | --------------------- | --------------------------------------------- | ---------------------------- | ------ |
| 21  | `SponsorshipListItem` | `Sponsorship/Sidebar/SponsorshipListItem.tsx` | Active; inactive; with badge | ⬜     |
| 22  | `ReviewRow`           | `Sponsorship/Review/ReviewRow.tsx`            | Default; highlighted         | ⬜     |
| 23  | `ReviewSection`       | `Sponsorship/Review/ReviewSection.tsx`        | With items; empty            | ⬜     |
| 24  | `CheckboxFilter`      | `Sponsorship/Filters/CheckboxFilter.tsx`      | Unchecked; checked; disabled | ⬜     |
| 25  | `SectionTitle`        | `Sponsorship/Forms/SectionTitle.tsx`          | Default; with subtitle       | ⬜     |
| 26  | `DynamicLabel`        | `Sponsorship/Forms/DynamicLabel.tsx`          | Required; optional           | ⬜     |

### Moderators atoms

| #   | Component                  | Source                               | Variants                             | Status |
| --- | -------------------------- | ------------------------------------ | ------------------------------------ | ------ |
| 27  | `CommunityMemberCard`      | `Moderators/CommunityMemberCard.tsx` | With avatar; no avatar; with actions | ⬜     |
| 28  | `Moderators/HeaderSection` | `Moderators/HeaderSection.tsx`       | Default; with count                  | ⬜     |

---

## Phase 3 — Feature Components (light stubs / callback props)

| #   | Component                                            | Source                                                   | Variants                                                 | Mock needed           | Status |
| --- | ---------------------------------------------------- | -------------------------------------------------------- | -------------------------------------------------------- | --------------------- | ------ |
| 29  | `CustomDatePicker`                                   | `CustomDatePicker.tsx`                                   | Default; initial range; clearable; maxDate; onChange log | None                  | ⬜     |
| 30  | `FileUploadComponents/UploadItem`                    | `FileUploadComponents.tsx`                               | Pending; in-progress; failed                             | None                  | ⬜     |
| 31  | `FileUploadComponents/UploadStatusTracker`           | `FileUploadComponents.tsx`                               | 0/partial/all done                                       | None                  | ⬜     |
| 32  | `ImagePreviewAndUploader`                            | `ImageProcessing/ImagePreviewAndUploader.tsx`            | Empty; image loaded; replace flow                        | File input stub       | ⬜     |
| 33  | `ImageCropper`                                       | `ImageProcessing/ImageCropper.tsx`                       | With src; aspect ratios                                  | Static image URL      | ⬜     |
| 34  | `ImportActionsFooter`                                | `ImportActionsFooter.tsx`                                | All buttons; disabled states; loading import             | None (callback props) | ⬜     |
| 35  | `ManagePosts/AddToggleButton`                        | `ManagePosts/AddToggleButton.tsx`                        | On; off; disabled                                        | None                  | ⬜     |
| 36  | `Embed/EmbedCode`                                    | `Embed/EmbedCode.tsx`                                    | JS snippet; iframe snippet                               | Static string         | ⬜     |
| 37  | `Embed/EmbedCard`                                    | `Embed/EmbedCard.tsx`                                    | Active; inactive; with actions                           | Static data           | ⬜     |
| 38  | `Embed/SegmentSections/ButtonSection`                | `Embed/SegmentSections/ButtonSection.tsx`                | Default config                                           | Static data           | ⬜     |
| 39  | `Embed/SegmentSections/TitleSection`                 | `Embed/SegmentSections/TitleSection.tsx`                 | Default config                                           | Static data           | ⬜     |
| 40  | `UserManagement/RoleDropdown`                        | `UserManagement/RoleDropdown.tsx`                        | All roles; disabled                                      | Static data           | ⬜     |
| 41  | `UserManagement/ChangeRole`                          | `UserManagement/ChangeRole.tsx`                          | Default; loading; error                                  | Callback stub         | ⬜     |
| 42  | `Sponsorship/Filters/SponsoredPostFilter`            | `Sponsorship/Filters/SponsoredPostFilter.tsx`            | Default; active filters                                  | Static data           | ⬜     |
| 43  | `Sponsorship/Sidebar/SponsorshipList`                | `Sponsorship/Sidebar/SponsorshipList.tsx`                | Populated; empty                                         | Static data           | ⬜     |
| 44  | `Sponsorship/SponsorshipDetails/MonetizeVideoSlider` | `Sponsorship/SponsorshipDetails/MonetizeVideoSlider.tsx` | Min/mid/max value                                        | None                  | ⬜     |
| 45  | `ManagePosts/LinkoutsModify/UrlSuggestions`          | `ManagePosts/LinkoutsModify/UrlSuggestions.tsx`          | Populated; empty                                         | Static data           | ⬜     |

---

## Phase 4 — Complex Flows (MSW mocks required)

> Prerequisite: add `@storybook/addon-mock` or MSW + `msw-storybook-addon` before starting.

| #   | Component                              | Source                                                        | Variants                              | Mock needed           | Status |
| --- | -------------------------------------- | ------------------------------------------------------------- | ------------------------------------- | --------------------- | ------ |
| 46  | `SocialHandlesSelector`                | `SocialHandlesSelector.tsx`                                   | Loading; populated tabs; selection    | MSW — handles API     | ⬜     |
| 47  | `CommunityGroupDropdown`               | `CommunityDropdown/CommunityGroupDropdown.tsx`                | Empty; loaded; search; pagination     | MSW — community API   | ⬜     |
| 48  | `UserManagement/InviteForm`            | `UserManagement/InviteForm.tsx`                               | Default; validation errors; loading   | MSW — invite API      | ⬜     |
| 49  | `UserManagement/BrandUserTable`        | `UserManagement/BrandUser/BrandUserTable.tsx`                 | Populated; empty; loading             | MSW — users API       | ⬜     |
| 50  | `UserManagement/ManageUserRolesTable`  | `UserManagement/UserRoles/ManageUserRolesTable.tsx`           | Populated; empty                      | MSW — roles API       | ⬜     |
| 51  | `Moderators/ContentModeration/Queued`  | `Moderators/ContentModeration/Queued.tsx`                     | Populated; empty                      | MSW — moderation API  | ⬜     |
| 52  | `Moderators/ContentModeration/History` | `Moderators/ContentModeration/History.tsx`                    | Populated; empty                      | MSW — moderation API  | ⬜     |
| 53  | `Moderators/ReportModal/Modal`         | `Moderators/ReportModal/Modal.tsx`                            | AI flagged; user flagged; with video  | MSW — reports API     | ⬜     |
| 54  | `Embed/EmbedView`                      | `Embed/EmbedView.tsx`                                         | Full embed builder flow               | MSW — embed API       | ⬜     |
| 55  | `Embed/EmbedPreview`                   | `Embed/EmbedPreview.tsx`                                      | Web; mobile preview                   | Static config         | ⬜     |
| 56  | `Sponsorship/Forms/SponsorshipForm`    | `Sponsorship/Forms/SponsorshipForm.tsx`                       | Empty; prefilled; validation errors   | MSW — sponsorship API | ⬜     |
| 57  | `Sponsorship/SponsoredPostSelector`    | `Sponsorship/SponsoredPostSelector/SponsoredPostSelector.tsx` | Populated grid; empty; loading        | MSW — posts API       | ⬜     |
| 58  | `CommonLinksFields`                    | `CommonLinksFields.tsx`                                       | Default; readonly; small; with errors | Formik stub           | ✅     |
| 59  | `CommonWalletDrawer`                   | `CommonWalletDrawer.tsx`                                      | Default step; add funds step          | MSW — wallet API      | ⬜     |

---

## Deferred / Skip

| Component                                                                                               | Reason                                        |
| ------------------------------------------------------------------------------------------------------- | --------------------------------------------- |
| `AdCreative/*`                                                                                          | Not prioritized for storybook                 |
| `OnboardSteps/index.tsx`                                                                                | 14-tab router — integration only              |
| `LiveEmailPreview`                                                                                      | iframe + workflow API                         |
| `CommonAnalyticsDashboard`                                                                              | Superset iframe                               |
| `OutboundCommunications/*`                                                                              | SMTP/email form flows, deep API coupling      |
| `SocialImport/*`                                                                                        | OAuth-gated, API heavy                        |
| `BrandInvitation/*`                                                                                     | Auth flow pages                               |
| `ClaimBrand/*`                                                                                          | Auth flow pages                               |
| `CreateBrand/*`                                                                                         | Auth flow pages                               |
| `SignUp/*`                                                                                              | Auth flow pages                               |
| `Login/*`                                                                                               | Auth flow pages                               |
| `DataLogs/*`                                                                                            | Utility renderers, no standalone visual value |
| `ChooeseBrand/index.tsx`                                                                                | Brand-context dependent                       |
| `NotificationTemplate/Modal.tsx`                                                                        | Notification API dependent                    |
| `VideoThumbnailGenerator/index.tsx`                                                                     | Video processing, browser API                 |
| `Google/ContinueWithGoogle.tsx`                                                                         | OAuth only                                    |
| `Agent/`, `Engage/`, `EngageEngine/`, `Grow/`, `Monetize/`, `ProjectManagement/`, `Quest/`, `Settings/` | Empty directories                             |

---

## Notes

- All stories go under `stories/components/Partial/`
- Use `Frame` / `Stack` from `stories/_utils.tsx` for layout
- Phase 1–2: no external mocks needed
- Phase 3: local promise stubs for API callbacks
- Phase 4: needs MSW setup before starting
- Total: **60 stories** across 4 phases
