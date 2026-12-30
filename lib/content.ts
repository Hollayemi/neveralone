type Page = { title: string; intro: string; sections: [string, string, string[]?][] };

export const pages: Record<string, Page> = {
  "how-it-works": {
    title: "How we help you",
    intro: "Support that continues after the first conversation. Here is what happens at each step.",
    sections: [
      ["Create a private account", "Pick a private sign-in name and a password. Consultants never see that name, only an anonymous ID. We do not ask for your email or phone number. Keep your recovery code safe."],
      ["Share what you are carrying", "Choose one or more areas, then write in your own words. You do not need to have it all figured out, or pretend to be doing better than you are.", ["Sexual temptation and pornography", "Gambling, substances and other habits", "Doubt, prayerlessness or feeling far from God", "Anger, jealousy and bitterness", "Unforgiveness, betrayal and conflict", "Pride, lying, envy or anything else"]],
      ["Get matched", "We match you automatically with an available consultant. If they cannot take your case, we find another."],
      ["Talk privately", "You exchange one to one messages with your consultant. Notifications never show what you wrote or which area you chose."],
      ["Build a plan together", "Set a goal and how often to check in. You can pause it. Your consultant sees your check-ins.", ["A short optional check-in", "A daily verse and prayer", "A weekly reflection", "A private calendar of your walk"]],
      ["Ask for someone at once", "When you are tempted or need prayer, ask from inside the app. Consultants on duty are alerted. It is free and needs no case."],
      ["Pray with others", "Join free prayer, devotion and discussion groups under a community name. You can write or send a short voice note."],
      ["When things are hard", "A setback ends the current streak on your calendar, but the days you showed up are never taken away. You can ask to talk, or simply continue."],
      ["Fees", "There is a small commitment fee for each case, shown before you pay. It covers two months from the day your consultant accepts, unless the payment screen says otherwise. After that you can renew. Reading your conversations, urgent help and prayer groups are always free. Money for a case that is already closed or paid for is returned."],
    ],
  },
  privacy: {
    title: "Your privacy",
    intro: "You should know who can see what before you write anything.",
    sections: [
      ["What others see", "Consultants see your anonymous ID, what you share with them, your plan check-ins and any calendar you choose to share. In groups, testimonies and celebrations others see only your community name. They must not ask who you are."],
      ["Who can read your words", "Your case is for you and your assigned consultant. Urgent help is for you and whoever answers. Group messages are for group members. Administrators do not get open access. A safeguarding officer may read a conversation that has been reported, and each reading is logged."],
      ["What we still process", "Running the service needs limited account, device and network information. What you share can reveal your religion, health or sex life, so we ask for your consent before you start. Payment providers see payer details, which are kept apart from your conversations. If push is on, your browser maker carries the notification, which never says what you are going through."],
      ["Limits of anonymity", "No service can promise complete anonymity. Details you write can identify you, and law or serious risk of harm can limit confidentiality.", ["Avoid real names, addresses and phone numbers", "Keep your password and recovery code to yourself", "Sign out on shared devices"]],
      ["Your choices", "In Account you can change notifications and delete your account. Deleting removes your cases, messages, calendars and posts. Payment records are kept without a link to you, and safety reports and audit entries are kept."],
    ],
  },
  safety: {
    title: "Safety and limits",
    intro: "Spiritual support is valuable, and it is not always enough on its own.",
    sections: [
      ["If you are in immediate danger", "Contact local emergency services or go to someone you trust now. Do not wait for a reply here."],
      ["Adults only", "You must be 18 or older. If you are younger, talk to a parent, pastor or another adult you trust."],
      ["Urgent help", "We ask consultants to cover every hour, but we cannot promise that someone will answer at once."],
      ["What we are not", "This is not an emergency line, medical care or therapy. Do not stop prescribed medicine or professional care because of advice received here."],
      ["What consultants must not do", "Report any of these.", ["Ask for money or gifts outside the platform", "Seek a romantic or personal relationship", "Move you to private contact", "Pressure you to join a church or group", "Promise guaranteed healing"]],
    ],
  },
  questions: {
    title: "Questions people ask",
    intro: "Plain answers, including the ones about limits.",
    sections: [
      ["Do I have to belong to a certain church?", "No. Christians of every denomination are welcome."],
      ["Is my confession posted anywhere?", "No. It is a private case. Only testimonies and milestones you choose to share appear to others."],
      ["Are consultants therapists?", "Not necessarily. They are reviewed Christian consultants, and you should not assume clinical training."],
      ["What if I lose my recovery code?", "You may not be able to get back in, because we do not hold an email or phone number for you."],
      ["How fast will someone reply?", "Each consultant states how soon they reply to messages. An offer nobody answers moves to someone else. Urgent requests alert whoever is on duty, but no time is guaranteed."],
      ["Can I stop?", "Yes. You can pause a plan, close a case or delete your account."],
    ],
  },
  terms: {
    title: "Terms of use",
    intro: "Draft of December 2026. These terms have not yet been reviewed by a lawyer.",
    sections: [
      ["Who may use it", "You must be 18 or older and tell the truth about your age. One person, one account."],
      ["What it is", "Christian encouragement, prayer and fellowship. It is not therapy, medical care, legal advice or an emergency service."],
      ["How to behave", "Treat others with respect.", ["Do not share anyone's identity or private details", "Do not ask for money or private contact", "Do not post abuse, sexual content or threats", "Report anything that worries you"]],
      ["Fees, refunds and gifts", "The commitment fee covers the period shown before you pay. Money paid for a closed or already covered case is returned. Ask for any other refund through support. Donations are gifts and do not buy priority."],
      ["Suspension", "We may remove content or suspend an account that breaks these terms or puts someone at risk."],
      ["Limits", "We cannot promise any outcome, a reply within a set time, or that the service is always available."],
    ],
  },
};
