import { photos } from "./images";

export const aboutIntro = {
  heading: "Welcome to COYASOR",
  paragraphs: [
    "COYASOR is a dynamic and forward-thinking organization founded with a profound commitment to fostering positive change in Liberia and across the African continent.",
    "Established in 2018, COYASOR is dedicated to addressing critical challenges and seizing opportunities in key areas such as youth empowerment, diplomacy, governance, democracy, climate change, and holistic social and economic development.",
  ],
  intro:
    "A youth-led organization, founded in 2018, building a better Liberia and Africa through diplomacy, democracy, climate action and empowerment.",
  button: { label: "Discover more", to: "/about" },
  image: photos.welcome,
};

// Text-only cards on the About page. Titles, subtitles and links come from data/themes.js.
export const whatWeDo = {
  heading: "What we do",
  linkLabel: "Learn more",
};

export const pillarsSection = {
  heading: "Our pillars",
  pillars: [
    "Volunteerism and hard work",
    "Charity and selflessness",
    "Unity",
    "Love and care",
    "Religious tolerance",
    "Servant heart leadership",
    "Integrity and accountability",
  ],
};

export const callToAction = {
  heading: "Be part of the change",
  text: "We invite you to join COYASOR in our mission to create a brighter and more equitable future for all. Together, we can empower the youth, promote good governance, address climate change, and foster sustainable development across Africa. Your support and participation are crucial in making this vision a reality.",
  button: { label: "Start Donating", to: "/payment" },
  secondaryButton: { label: "Apply to a program", to: "/programs" },
};

export const visionMission = [
  {
    heading: "Our Vision",
    text: "A Flourishing Africa and Beyond, Where All Children, Youth, and Adults Are Safe, Sheltered, and Empowered. They experience peace, security, emotional well-being, and justice. They possess a powerful voice that is heard, and they can access opportunities to develop their full potential, irrespective of their gender, disabilities, cultural, or religious background.",
  },
  {
    heading: "Our Mission",
    text: "Our organization is committed to achieving sustainable development in Liberia and throughout Africa by fostering and harnessing the unbounded innovative potential of young individuals, empowering them as diplomats, advocating for good governance, advancing democratic values, addressing the challenges posed by climate change, and promoting comprehensive social and economic empowerment.",
  },
];
