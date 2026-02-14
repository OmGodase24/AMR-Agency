export interface Agency {
  name: string;
  tagline: string;
  philosophy: string;
  totalContractValue: number;
  founded: number;
  contactEmail: string;
  socialMedia: {
    twitter?: string;
    instagram?: string;
  };
}

export const AMR_AGENCY: Agency = {
  name: 'AMR Agency',
  tagline: 'Quality > Quantity',
  philosophy: 'We don\'t collect clients. We build legacies.',
  totalContractValue: 200_000_000,
  founded: 2020,
  contactEmail: 'info@amragency.com',
  socialMedia: {
    twitter: 'https://twitter.com/amragency',
    instagram: 'https://instagram.com/amragency',
  },
};
