# 🎨 Tendril Design System Integration

This document details the exact design system integration from [Tendril](https://mytendril.com) into Live MART.

---

## 🎨 Color Palette (Exact Tendril Colors)

### Primary Colors
- **Black/Text Primary**: `#1A1A1A` - Used for headings, buttons, and primary text
- **Gray Scale**:
  - `#FAFAFA` - Background gray-50
  - `#F5F5F5` - Background gray-100
  - `#E5E5E5` - Borders gray-200
  - `#D4D4D4` - Borders gray-300
  - `#A3A3A3` - Text gray-400
  - `#737373` - Text gray-500
  - `#525252` - Text gray-600
  - `#404040` - Text gray-700
  - `#262626` - Text gray-800
  - `#1A1A1A` - Text gray-900 (primary)

### Background Colors
- **White**: `#FFFFFF` - Primary background
- **Cream**: `#FAF9F6` - Subtle background variation
- **Light Gray**: `#FAFAFA` - Section backgrounds

### Accent Colors
- **Buttons**: `#1A1A1A` (black) with white text
- **Hover States**: `#262626` (slightly lighter black)
- **Borders**: `#E5E5E5` (light gray)

---

## 🔤 Typography

### Font Family
- **Primary Font**: `Inter` (Google Fonts)
- **Fallback**: System fonts (San Francisco, Segoe UI, Roboto)

### Font Weights
- **Light**: 300
- **Regular**: 400
- **Medium**: 500
- **Semibold**: 600
- **Bold**: 700
- **Extra Bold**: 800
- **Black**: 900

### Letter Spacing
- **Tighter**: `-0.04em` (Hero titles)
- **Tight**: `-0.02em` (Headings)
- **Normal**: `-0.01em` (Body text)

### Typography Scale
- **Hero Title**: `clamp(2.5rem, 5vw, 4.5rem)` - 800 weight
- **Section Headings**: `3xl` to `4xl` (1.875rem to 2.25rem) - 700 weight
- **Subheadings**: `xl` to `2xl` (1.25rem to 1.5rem) - 500-600 weight
- **Body Text**: `base` to `lg` (1rem to 1.125rem) - 400 weight
- **Small Text**: `sm` to `xs` (0.875rem to 0.75rem) - 400-500 weight

---

## 🎯 UI Components

### Buttons
- **Primary Button**: 
  - Background: `#1A1A1A` (black)
  - Text: White
  - Border: 2px solid `#1A1A1A`
  - Hover: Background `#262626`, slight lift with shadow
  - Border radius: `0.5rem` (8px)
  - Font: Inter, 600 weight, `-0.01em` letter spacing

- **Secondary Button**:
  - Background: Transparent
  - Text: `#1A1A1A`
  - Border: 1px solid `#D4D4D4`
  - Hover: Border `#1A1A1A`, background `#FAFAFA`

### Cards
- **Product Cards**:
  - Background: White
  - Border: 1px solid `#E5E5E5`
  - Border radius: `1rem` (16px)
  - Hover: Border `#D4D4D4`, shadow `0 12px 40px rgba(0, 0, 0, 0.08)`
  - Transform: `translateY(-4px)` on hover

### Input Fields
- **Style**:
  - Border: 1px solid `#D4D4D4`
  - Border radius: `0.5rem` (8px)
  - Padding: `0.75rem 1rem`
  - Focus: Border `#1A1A1A`, shadow `0 0 0 3px rgba(26, 26, 26, 0.1)`
  - Placeholder: `#737373`

### Trust Badges
- **Style**:
  - Icon: `#1A1A1A` (black)
  - Text: `#262626` (dark gray)
  - Font: Medium (500), `-0.01em` letter spacing
  - Spacing: `gap-2` between icon and text

---

## 📐 Spacing & Layout

### Section Spacing
- **Desktop**: `6rem` (96px) top and bottom padding
- **Mobile**: `4rem` (64px) top and bottom padding
- **Between Elements**: `mb-12` (3rem / 48px) for headings

### Container
- **Max Width**: Standard container with `mx-auto`
- **Padding**: `px-4` (1rem / 16px) on mobile, responsive on desktop

### Grid Gaps
- **Product Grid**: `gap-3` (0.75rem / 12px)
- **Category Grid**: `gap-3` (0.75rem / 12px)
- **Flex Gaps**: `gap-4` to `gap-8` depending on context

---

## 🎭 Visual Elements

### Borders
- **Thickness**: 1px
- **Color**: `#E5E5E5` (gray-200) for most borders
- **Light Borders**: `#F5F5F5` (gray-100) for subtle separation

### Shadows
- **Card Hover**: `0 12px 40px rgba(0, 0, 0, 0.08)`
- **Button Hover**: `0 4px 12px rgba(0, 0, 0, 0.15)`
- **Minimal shadows**: Very subtle, almost imperceptible

### Transitions
- **Duration**: `0.3s` for most interactions
- **Easing**: `cubic-bezier(0.4, 0, 0.2, 1)` (smooth, natural)
- **Hover Effects**: Subtle transforms (`translateY(-2px)` to `-4px`)

---

## 🏗️ Component Updates

### 1. Navigation Bar
- **Background**: White with `#E5E5E5` bottom border
- **Height**: `h-20` (80px)
- **Logo**: Black background (`#1A1A1A`) with white icon
- **Links**: Gray-800 text, hover to gray-900
- **Font**: Medium weight, `-0.01em` letter spacing

### 2. Hero Section
- **Background**: Pure white
- **Typography**: Extra large, bold, tight letter spacing
- **Carousel**: Smooth transitions, minimal controls
- **CTA Button**: Black button with white text

### 3. Product Cards
- **Style**: Clean white cards with subtle borders
- **Hover**: Lift effect with shadow
- **Typography**: Tight letter spacing, medium weight
- **Colors**: Black text, gray accents

### 4. Footer
- **Background**: White
- **Links**: Gray-600 text, hover to gray-900
- **Headings**: Uppercase, semibold, wide letter spacing
- **Social Icons**: Gray-600, hover to gray-900

### 5. Trust Badges
- **Layout**: Horizontal, centered
- **Icons**: Black/gray
- **Text**: Medium weight, tight letter spacing
- **Spacing**: Generous gaps between items

### 6. Email Subscription
- **Input**: Clean white input with gray border
- **Button**: Black button
- **Typography**: Large, bold heading

---

## 📱 Responsive Design

### Breakpoints
- **Mobile**: Default (< 768px)
- **Tablet**: `md:` (≥ 768px)
- **Desktop**: `lg:` (≥ 1024px)
- **Large Desktop**: `xl:` (≥ 1280px)

### Typography Scaling
- Hero titles use `clamp()` for fluid scaling
- Section headings scale from `2xl` to `4xl`
- Body text remains consistent

---

## ✨ Key Design Principles

1. **Minimalism**: Clean, uncluttered design
2. **Typography First**: Large, bold, readable text
3. **Neutral Palette**: Black, white, and grays
4. **Subtle Interactions**: Gentle hover effects
5. **Generous Spacing**: Lots of white space
6. **Consistent Borders**: 1px, light gray
7. **Tight Letter Spacing**: Modern, refined look
8. **No Color Accents**: Pure monochrome with black emphasis

---

## 🔄 Files Updated

1. **`app/globals.css`**:
   - Added Inter font import
   - Defined Tendril color variables
   - Added custom classes (`.btn-tendril`, `.card-tendril`, etc.)
   - Updated typography styles

2. **`tailwind.config.ts`**:
   - Updated color palette to match Tendril
   - Added Inter font family
   - Updated letter spacing scale

3. **`app/layout.tsx`**:
   - Removed Inter font import (now in CSS)
   - Clean body tag

4. **`app/page.tsx`**:
   - Updated all colors to black/gray palette
   - Updated typography sizes and weights
   - Added letter spacing
   - Updated spacing to match Tendril

5. **`components/Navbar.tsx`**:
   - Updated to black/gray color scheme
   - Added letter spacing
   - Updated hover states

6. **`components/Footer.tsx`**:
   - Updated to Tendril style
   - Organized sections
   - Updated colors and typography

7. **`components/Chatbot.tsx`**:
   - Updated to black/gray color scheme
   - Matched Tendril button styles

---

## 🎯 Design Matches

✅ **Exact Color Match**: Black (#1A1A1A) primary, white backgrounds, gray accents  
✅ **Typography Match**: Inter font, tight letter spacing, bold headings  
✅ **Spacing Match**: Generous padding, consistent gaps  
✅ **Component Style**: Clean cards, minimal borders, subtle shadows  
✅ **Button Style**: Black buttons with white text  
✅ **Trust Badges**: Horizontal layout with icons  
✅ **Footer Style**: Organized sections, clean links  
✅ **Hero Section**: Large typography, clean design  

---

## 📝 Notes

- All primary colors (blue) have been replaced with black/gray
- Typography uses Inter font throughout
- Letter spacing is tight (`-0.01em` to `-0.04em`)
- Spacing is generous (section-tendril class: 4rem/6rem)
- Hover effects are subtle and refined
- No bright colors - pure monochrome aesthetic

---

**Reference**: [Tendril Website](https://mytendril.com/?ref=ecommdesign)

