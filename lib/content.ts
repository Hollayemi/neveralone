type Page = { title: string; intro: string; sections: [string, string, string[]?][] };

export const pages: Record<string, Page> = {
  "how-it-works": {
    title: "How we help you",
    intro: "Support that continues after the first conversation. Here is what happens at each step.",
    sections: [
      ["Create a private account", "Pick a private sign-in name and a password. Consultants never see that name, only an anonymous ID. We do not ask for your email or phone number. Keep your recovery code safe."],
      ["Share what you are carrying", "Choose one or more areas, then write in your own words. You do not need to have it all figured out, or pretend to be doing better than you are.", ["Sexual temptation and pornography", "Gambling, substances and other habits", "Doubt, prayerlessness or feeling far from God", "Anger, jealousy and bitterness", "Unforgiveness, betrayal and conflict", "Pride, lying, envy or anything else"]],
      ["Choose who walks with you", "Pick a consultant by their areas of focus, languages and availability, or ask to be matched. A consultant may decline, and you will be able to choose again. You can also ask to change later."],
      ["Talk privately", "You exchange one to one messages with your consultant. Notifications never show what you wrote or which area you chose."],
      ["Build a plan together", "You agree on a focus, a goal and how often to check in. You can change, pause or end it.", ["A short optional check-in", "Reflection and scripture", "A regular follow-up with your consultant", "A review of your goals"]],
      ["When things are hard", "If you have a setback or miss a check-in, nothing is reset and nobody scores you. You can ask to talk, or simply continue."],
      ["Fees", "Some services may carry a fee. Prices are not yet set and will be shown before you pay. Safety information and your existing conversations are never charged for."],
    ],
  },
  privacy: {
    title: "Your privacy",
    intro: "You should know who can see what before you write anything.",
    sections: [
      ["What others see", "Consultants see your anonymous ID and what you choose to share with them. They must not ask who you are."],
      ["Who can read your words", "Your case is for you and your assigned consultant. Administrators do not get open access. A restricted safeguarding officer may review a case when there is a serious safety concern."],
      ["What we still process", "Running the service needs limited account, device and network information. Payment providers see payer details, which are kept apart from your conversations."],
      ["Limits of anonymity", "No service can promise complete anonymity. Details you write can identify you, and law or serious risk of harm can limit confidentiality.", ["Avoid real names, addresses and phone numbers", "Keep your password and recovery code to yourself", "Sign out on shared devices"]],
      ["Your choices", "You can manage notifications and ask for your account and data to be deleted. Some records may have to be kept for legal or safety reasons, and we will say which."],
    ],
  },
  safety: {
    title: "Safety and limits",
    intro: "Spiritual support is valuable, and it is not always enough on its own.",
    sections: [
      ["If you are in immediate danger", "Contact local emergency services or go to someone you trust now. Do not wait for a reply here."],
      ["What we are not", "This is not an emergency line, medical care or therapy. Do not stop prescribed medicine or professional care because of advice received here."],
      ["What consultants must not do", "Report any of these.", ["Ask for money or gifts outside the platform", "Seek a romantic or personal relationship", "Move you to private contact", "Pressure you to join a church or group", "Promise guaranteed healing"]],
    ],
  },
  questions: {
    title: "Questions people ask",
    intro: "Plain answers, including the ones about limits.",
    sections: [
      ["Do I have to belong to a certain church?", "No. Christians of every denomination are welcome."],
      ["Is my confession posted anywhere?", "No. There is no public feed. It is a private case."],
      ["Are consultants therapists?", "Not necessarily. They are reviewed Christian consultants, and you should not assume clinical training."],
      ["What if I lose my recovery code?", "You may not be able to get back in, because we do not hold an email or phone number for you."],
      ["How fast will someone reply?", "Response times are not set yet, so we will not promise one."],
      ["Can I stop?", "Yes. You can pause a plan, close a conversation or ask to delete your account."],
    ],
  },
};
