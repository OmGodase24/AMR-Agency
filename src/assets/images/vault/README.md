# The Vault — Image Requirements

Add your lifestyle photos here with these exact filenames:

| Filename | Subject | Suggested Dimensions | Grid Size |
|----------|---------|----------------------|-----------|
| `reaves-golf.jpg` | Austin Reaves golfing | 800×1200px (portrait) | Tall |
| `laravia-fashion.jpg` | Jake LaRavia fashion/streetwear | 800×800px (square) | Square |
| `sharpe-workout.jpg` | Day'Ron Sharpe gym/workout | 1200×800px (landscape) | Wide |
| `holmes-court.jpg` | DaRon Holmes II courtside/casual | 800×800px (square) | Square |
| `smith-studio.jpg` | Dru Smith studio/portrait session | 800×1200px (portrait) | Tall |
| `team-dinner.jpg` | AMR team dinner/group shot | 1200×800px (landscape) | Wide |

## Image Guidelines

- **Format:** JPG or WebP preferred
- **Quality:** High-res, minimum 800px on shortest side
- **Style:** Candid, lifestyle, off-court moments
- **Filter:** Images will automatically display in B&W and reveal color on hover

## Optional: Add More Images

To add more images, edit `vault.component.ts` and add entries to the `images` array:

```typescript
{ src: 'assets/images/vault/your-image.jpg', alt: 'Description', size: 'tall' | 'wide' | 'square' }
```
