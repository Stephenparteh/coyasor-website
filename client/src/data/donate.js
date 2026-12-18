import { photos } from "./images";
import { site } from "./site";

export const donateAppeal = {
  heading: "Support COYASOR",
  // TODO: replace with the final appeal text from COYASOR.
  paragraphs: [
    "Your support helps COYASOR empower young people, promote good governance, address climate change and foster sustainable development across Liberia and Africa.",
    "Every contribution, large or small, helps us reach more young people.",
  ],
  image: photos.seatedLawn,
};

// No payment processing: this page only shows how to give.
// To add a method, add one more object to `methods`. icon: 'mobile' | 'bank' | 'wallet'.
// A value of null shows "To be announced" until the real detail is added.
export const paymentInstructions = {
  heading: "How to give",
  intro:
    "Please use the details below. Contact us if you need help or prefer another way to give.",
  pendingLabel: "To be announced",
  methods: [
    {
      title: "Mobile Money",
      icon: "mobile",
      details: [
        // TODO: confirm the Mobile Money number and the name it is registered under.
        { label: "Mobile Money number", value: site.phones[0] },
        { label: "Mobile Money name", value: site.name },
      ],
    },
    {
      title: "Bank",
      icon: "bank",
      details: [
        { label: "Bank name", value: null }, // TODO
        { label: "Account name", value: null }, // TODO
        { label: "Account number", value: null }, // TODO
      ],
    },
    {
      title: "PayPal",
      icon: "wallet",
      details: [
        { label: "PayPal email or link", value: null }, // TODO: remove this method if COYASOR has no PayPal account
      ],
    },
  ],
  contactLabel: "Contact us",
};
