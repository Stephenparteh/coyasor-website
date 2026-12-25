import { photos } from "./images";

export const teamSection = {
  heading: "Meet Our Team",
  link: { label: "Meet the full team", to: "/team" },
  previewCount: 3,
  image: photos.membersLawn,
};

export const team = [
  {
    name: "Samuka F. Amos",
    role: "Founder & Executive Director (FED)",
    image: {
      src: "/images/samuka-f-amos.png",
      alt: "Portrait of Samuka F. Amos",
      position: "50% 20%",
    },
    // TODO: portrait not supplied yet (initials show until it is)
  },
  {
    name: "Theophilus Amoo",
    role: "Admin & Finance Officer",
    image: {
      src: "/images/theophilus-amoo.webp",
      alt: "Portrait of Theophilus Amoo",
      position: "50% 20%",
    },
  },
  {
    name: "Abraham G. Shannon",
    role: "Program Director",
    image: {
      src: "/images/abraham-g-shannon.webp",
      alt: "Portrait of Abraham G. Shannon",
      position: "50% 20%",
    },
  },
  {
    name: "Isaac Lakpasiyoe",
    role: "Coordinator, Thinkers Youth Summit Model United Nations (TYSMUN)",
    image: {
      src: "/images/isaac-lakpasiyoe.png",
      alt: "Portrait of Isaac Lakpasiyoe",
      position: "50% 20%",
    },
    // TODO: add the portrait. There is no web file yet; the original is assets-original/Lakpasiyoe.png (convert to /images/isaac-lakpasiyoe.webp).
  },
  {
    name: "Mariam B. Johnson",
    role: "Executive Assistant",
    image: {
      src: "/images/mariam-johnson.png",
      alt: "Portrait of Mariam B. Johnson",
      position: "50% 20%",
    },
    // TODO: add the portrait. There is no web file yet; the original is assets-original/Mariambjohnson.png (convert to /images/mariam-johnson.webp).
  },
  {
    name: "Augustina L. Appleton",
    role: "EmpowerU Coordinator",
    image: {
      src: "/images/augustina-appleton.png",
      alt: "Portrait of Augustina L. Appleton",
      position: "50% 20%",
    },
    // TODO: add the portrait. There is no web file yet; the original is assets-original/Augustinalappleton.png (convert to /images/augustina-appleton.webp).
  },
];
