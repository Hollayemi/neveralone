// King James Version, which is in the public domain.
const verses: [string, string, string][] = [
  ["The Lord is nigh unto them that are of a broken heart; and saveth such as be of a contrite spirit.", "Psalm 34:18", "Lord, stay near to me today. Amen."],
  ["God is our refuge and strength, a very present help in trouble.", "Psalm 46:1", "Be my refuge in this hour. Amen."],
  ["Come unto me, all ye that labour and are heavy laden, and I will give you rest.", "Matthew 11:28", "I bring you what is heavy. Give me rest. Amen."],
  ["Fear thou not; for I am with thee: be not dismayed; for I am thy God.", "Isaiah 41:10", "Take my fear and hold me up. Amen."],
  ["It is of the Lord's mercies that we are not consumed, because his compassions fail not. They are new every morning: great is thy faithfulness.", "Lamentations 3:22-23", "Thank you for new mercy this morning. Amen."],
  ["There is therefore now no condemnation to them which are in Christ Jesus, who walk not after the flesh, but after the Spirit.", "Romans 8:1", "Help me walk free of shame and after your Spirit. Amen."],
  ["Create in me a clean heart, O God; and renew a right spirit within me.", "Psalm 51:10", "Create that clean heart in me. Amen."],
  ["Submit yourselves therefore to God. Resist the devil, and he will flee from you.", "James 4:7", "I submit to you. Give me strength to resist. Amen."],
  ["Let us therefore come boldly unto the throne of grace, that we may obtain mercy, and find grace to help in time of need.", "Hebrews 4:16", "I come for mercy and help in my need. Amen."],
  ["For a just man falleth seven times, and riseth up again.", "Proverbs 24:16", "When I fall, lift me to stand again. Amen."],
  ["My grace is sufficient for thee: for my strength is made perfect in weakness.", "2 Corinthians 12:9", "Be strong where I am weak. Amen."],
  ["I can do all things through Christ which strengtheneth me.", "Philippians 4:13", "Strengthen me for today only. Amen."],
];

export const verseFor = (date = new Date()) => {
  const [text, ref, prayer] = verses[Math.floor(date.getTime() / 86_400_000) % verses.length];
  return { text, ref, prayer };
};
