# Korea University Academic Assessment Design System

## 1. Metadata
- **Name**: Korea University Academic Assessment
- **Base Style**: Academic Assessment & Examination Interface
- **Primary Color**: `#862633` (Korea University Crimson)
- **Secondary / Accent Color**: `#C5A059` (Korea University Academic Gold)
- **Typography**: Inter (Body/Headings) + JetBrains Mono / monospace (Code blocks)
- **Roundness**: `8px` (`rounded-lg`)

## 2. Design Tokens & Color Palette

### Surfaces & Backgrounds
- `surface`: `#f8f9ff` (Canvas background)
- `surface-container-lowest`: `#ffffff` (Card containers, test papers, scorecard card)
- `surface-container-low`: `#eff4ff` (Nested blocks, code snippet panels)
- `surface-dim`: `#cbdbf5` (Borders, divider lines, disabled states)
- `header-background`: `#862633` (KU Crimson navigation bar header)

### Korea University Brand & Accents
- `primary`: `#862633` (KU Crimson — primary CTAs, main titles, header background)
- `primary-hover`: `#6d1e29` (Crimson hover/active state)
- `on-primary`: `#ffffff` (Text on crimson surfaces)
- `secondary`: `#c5a059` (KU Gold / Warm Ochre — highlights, secondary badges, accents)
- `secondary-container`: `#fbf6ec` (Light gold tint background)
- `on-secondary`: `#4d380e` (Text on gold tint)

### Semantic & Assessment Feedback
- `warning-surface`: `#fffbeb` (Amber notice banner background)
- `warning-border`: `#fde68a` (Notice banner border)
- `warning-text`: `#92400e` (Notice banner headline & body copy)
- `error / wrong`: `#b91c1c` (Wrong answer status flag & border bar)
- `success / correct`: `#15803d` (Correct answer accent & confirmation)
- `code-bg`: `#f1f5f9` (Code block background with `#334155` syntax text)

## 3. Typography & Hierarchy
- **Primary Font**: `Inter`, system-ui, -apple-system, sans-serif
- **Code / Monospace**: `JetBrains Mono`, `Fira Code`, `monospace`
- **Display / Score**: 48px–56px, SemiBold / Bold (`50 / 100`)
- **Heading 1**: 20px–24px, Bold (`Answers and explanations`)
- **Heading 2**: 16px–18px, SemiBold (`What does this code print?`)
- **Body & Explanations**: 14px–15px, Regular, 1.5 line-height
- **Metadata**: 12px–13px, Medium (`Question 1`, `5 of 10 correct`, student metadata)

## 4. Shape & Spacing
- **Corner Radius**: `8px` (`rounded-lg`) for cards, buttons, banners
- **Borders**: `1px solid #e2e8f0` for containers; `4px` solid border on card edge for status accents
