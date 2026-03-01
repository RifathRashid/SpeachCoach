export interface SampleSpeech {
  id: string;
  title: string;
  category: "meeting" | "debate" | "pitch" | "general";
  difficulty: "beginner" | "intermediate" | "advanced";
  text: string;
  wordCount: number;
  estimatedMinutes: number;
}

const speeches: SampleSpeech[] = [
  {
    id: "quarterly-update",
    title: "Quarterly Business Update",
    category: "meeting",
    difficulty: "beginner",
    text: `Good morning, everyone. Thank you for joining today's quarterly review. I want to walk you through three key areas: our revenue performance, customer acquisition, and the product roadmap for next quarter.

First, revenue. We closed the quarter at twelve point three million dollars, which represents a fifteen percent increase over the previous quarter. This growth was driven primarily by expansion within our existing enterprise accounts, particularly in the healthcare and financial services verticals.

Second, customer acquisition. We added forty-seven new customers this quarter, bringing our total to over six hundred. Our sales cycle shortened by eight days on average, which tells me our messaging and demo process are resonating better with prospects.

Finally, looking ahead. Next quarter, we are launching two major features that our customers have been requesting: advanced analytics dashboards and automated workflow integrations. Engineering is on track, and we expect to begin beta testing within six weeks.

I'm confident in our trajectory. The fundamentals are strong, the team is executing well, and the market opportunity remains significant. I'll open it up for questions now.`,
    wordCount: 172,
    estimatedMinutes: 1,
  },
  {
    id: "climate-debate",
    title: "Climate Policy Debate Opening",
    category: "debate",
    difficulty: "intermediate",
    text: `Ladies and gentlemen, the question before us today is not whether climate change is real. The science is settled. The question is whether we have the courage to act at the scale this crisis demands.

My opponent will tell you that aggressive climate policy hurts the economy. But I ask you to consider this: the cost of inaction is far greater than the cost of action. Last year alone, climate-related disasters caused over three hundred billion dollars in damages worldwide. That is not an abstract number. Those are homes destroyed, businesses shuttered, and communities displaced.

The transition to clean energy is not just an environmental imperative. It is an economic opportunity. Countries that lead in renewable technology will dominate the industries of the twenty-first century. We can either lead that transition or be left behind.

Some say we should move gradually. But gradualism in the face of an accelerating crisis is not prudence. It is denial dressed up as caution. We need binding emissions targets, massive investment in green infrastructure, and a just transition plan that protects workers in fossil fuel industries.

The clock is ticking. Every year we delay, the problem gets harder and more expensive to solve. We owe it to the next generation to act decisively, and we owe it to ourselves to act now.`,
    wordCount: 207,
    estimatedMinutes: 2,
  },
  {
    id: "startup-pitch",
    title: "Startup Elevator Pitch",
    category: "pitch",
    difficulty: "beginner",
    text: `Every day, small business owners spend three hours on average managing their inventory manually. They use spreadsheets, sticky notes, and gut feeling. And every day, they lose money because of stockouts, over-ordering, and wasted products.

We built SmartStock, an AI-powered inventory management platform designed specifically for small businesses. Our system connects to your point-of-sale, learns your sales patterns, and automatically predicts what you need to order and when.

Our customers reduce waste by thirty percent and never run out of their best-selling products. We charge forty-nine dollars per month, and most customers see a return on investment within the first two weeks.

We have two hundred paying customers, growing twenty percent month over month, and we are raising one point five million dollars to expand our sales team and add integrations with the top ten point-of-sale systems. We would love to have you join us on this journey.`,
    wordCount: 152,
    estimatedMinutes: 1,
  },
  {
    id: "team-motivation",
    title: "Team Motivation Speech",
    category: "general",
    difficulty: "intermediate",
    text: `I know the last few months have been tough. We lost a major client, our product launch was delayed, and I can see the fatigue in this room. I feel it too. But I want to share something with you today.

Every great team I have ever studied hit a moment like this. A moment where the easy thing to do is lower the bar, play it safe, and just get through the quarter. But the teams that become legendary do something different. They use moments like this as fuel.

Think about what we have accomplished in the past year. We rebuilt our entire platform from the ground up. We entered two new markets. We hired thirty incredible people who chose to bet on this company. None of that was easy, and none of it happened by accident. It happened because this team refuses to settle for mediocre.

So here is what I am asking. I am not asking you to work harder. You are already working hard. I am asking you to believe harder. Believe that the product we are building matters. Believe that the setbacks we have faced are making us stronger. And believe that six months from now, we will look back at this moment as the turning point.

Let's get back to work. Not because we have to, but because we want to build something extraordinary.`,
    wordCount: 218,
    estimatedMinutes: 2,
  },
  {
    id: "policy-proposal",
    title: "Education Policy Proposal",
    category: "debate",
    difficulty: "advanced",
    text: `The achievement gap in American education is not a mystery. It is a predictable consequence of systemic underinvestment. Students in the lowest-income quartile are five times more likely to drop out of high school than their wealthiest peers. This is not a reflection of ability. It is a reflection of opportunity.

Today, I am proposing a three-part framework to address this crisis. First, universal pre-kindergarten for all three and four year olds. The research is overwhelming: high-quality early childhood education yields seven dollars in long-term economic benefit for every dollar invested. This is not charity. This is the highest-return investment our society can make.

Second, we must fundamentally restructure how we fund public schools. The current system, which ties school funding to local property taxes, is a mechanism that guarantees inequality. Wealthy neighborhoods get well-funded schools. Poor neighborhoods do not. We need a weighted funding formula that directs more resources to the students who need them most.

Third, teacher compensation. We ask teachers to shape the future of our society, and then we pay them less than entry-level software engineers. If we want to attract and retain the best talent in our classrooms, we need to pay teachers like the professionals they are. I am proposing a minimum starting salary of sixty thousand dollars for all public school teachers, with performance-based increases that can reach six figures.

Critics will ask how we pay for this. My answer is simple: how can we afford not to? Every student who drops out costs our economy over six hundred thousand dollars in lost lifetime earnings and increased social services. Investing in education is not spending. It is saving.`,
    wordCount: 268,
    estimatedMinutes: 2,
  },
];

export function getRandomSpeech(): SampleSpeech {
  const index = Math.floor(Math.random() * speeches.length);
  return speeches[index];
}

export function getSpeechByDifficulty(
  difficulty: SampleSpeech["difficulty"]
): SampleSpeech {
  const filtered = speeches.filter((s) => s.difficulty === difficulty);
  return filtered[Math.floor(Math.random() * filtered.length)];
}

export function getAllSpeeches(): SampleSpeech[] {
  return speeches;
}
