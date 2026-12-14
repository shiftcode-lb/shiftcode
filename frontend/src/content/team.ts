/**
 * Founders, as published on the current site (frontend/src/components/Team.jsx).
 * INPUT NEEDED: confirm whether Elham and Batoul (photos exist in the old repo)
 * are team members, their roles and consent; consistent portrait photography.
 */
export type Person = {
  name: string;
  role: string;
  focus: string;
  bio: string;
  photo: { src: string; width: number; height: number };
  links: { label: string; href: string }[];
};

export const founders: Person[] = [
  {
    name: "Mohamad Kassem",
    role: "Co-founder",
    focus: "Cybersecurity & software",
    bio: "Cybersecurity researcher, penetration tester and web developer focused on building secure, scalable applications and finding vulnerabilities before they become threats.",
    photo: { src: "/team/mak.webp", width: 630, height: 1188 },
    links: [
      { label: "Portfolio", href: "https://mohammadkassem.net" },
      { label: "LinkedIn", href: "https://www.linkedin.com/in/mohammadd-kassemm" },
    ],
  },
  {
    name: "Ali Issa",
    role: "Co-founder",
    focus: "UI/UX design",
    bio: "UI/UX designer focused on intuitive, user-centred digital experiences that turn ideas into polished product interfaces.",
    photo: { src: "/team/ali.webp", width: 863, height: 939 },
    links: [
      { label: "Portfolio", href: "https://ali-issa.figma.site/" },
      { label: "LinkedIn", href: "https://www.linkedin.com/in/ali-issa-18034234b" },
    ],
  },
  {
    name: "Roaa El-Mir",
    role: "Co-founder",
    focus: "AI & software engineering",
    bio: "AI and software engineer focused on building intelligent applications, integrating machine learning, and developing modern, scalable web platforms.",
    photo: { src: "/team/roaa.webp", width: 692, height: 917 },
    links: [
      { label: "Portfolio", href: "https://roaaelmir.net" },
      { label: "LinkedIn", href: "https://www.linkedin.com/in/roaa-elmir" },
    ],
  },
];
