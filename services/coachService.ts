
import { UserProgress } from "../types";

export interface CoachReaction {
  base: string;       // The character body (e.g., Chicken)
  expression: string; // The facial expression/mood emoji
  mood: 'angry' | 'happy' | 'neutral' | 'excited' | 'suspicious';
  title: string;
  message: string;
}

// Helper to get random item from array
const getRandom = (arr: string[]) => arr[Math.floor(Math.random() * arr.length)];

/**
 * Corpus for different stages
 * Tone: Cheeky, "Poisonous Tongue" (毒舌), Gen-Z slang, German expat memes (Liu De Hua)
 */

const MESSAGES_STAGE_1 = [ // 0-5 mins (The Roast/Wake up)
  "只有这点时长？你的德语水平和德铁 (DB) 准点率有的一拼。",
  "外管局的信看懂了吗？看不懂还不滚去背单词！",
  "今天又是想退学的一天？Telc 报名费大风刮来的？",
  "Der, Die, Das 分清了吗就在这摸鱼？",
  "你这单词量，去超市买菜只能用手指指点点吧？",
  "醒醒！被窝里没有 C1 证书，只有挂科通知单。",
  "再不学，延签的时候签证官的脸色可比我难看。",
  "别刷了，再刷手机你的词汇量也不会无性繁殖。",
  "听说你明天有 Termin？口语练好了吗？"
];

const MESSAGES_STAGE_2 = [ // 5-15 mins (Reluctant Praise/Push)
  "哟，终于动起来了，我还以为你被床封印了。",
  "背单词比等 Termin 容易多了，且背且珍惜。",
  "保持这个速度，也许能在头发掉光前考过 TestDaF。",
  "稍微有点样子了。不过刚才那个词你是不是又蒙的？",
  "这点运动量，连吃个 Döner 的热量都消耗不掉。",
  "虽然听力还是像在听天书，但至少你肯打开 APP 了。",
  "继续保持，别像周日的德国公交车一样，半天不来一辆。"
];

const MESSAGES_STAGE_3 = [ // 15-30 mins (High Intensity/Mockery)
  "有点东西啊。虽然发音还是那是那个味儿（土味）。",
  "加油！再坚持一下，今晚奖励你一个 Döner (Mit Alles)。",
  "不仅单词记住了，连脑子里的水都甩干了不少。",
  "这专注度，连德国邻居投诉都没听见吧？",
  "我看你骨骼清奇，是块学变格这门玄学的料。",
  "冲鸭！别像周日的德国商店一样，说关门就关门。",
  "这波连胜很强，看来是为了省下请翻译的钱拼了。"
];

const MESSAGES_STAGE_4 = [ // 30+ mins (God Mode/Tsundere)
  "行了行了，大神受我一拜。快去休息吧，别卷死别人。",
  "今天的努力程度，连德国老太都觉得你是处女座。",
  "你可以关掉 APP 了。再学下去，歌德都要从棺材里跳出来给你鼓掌。",
  "任务超额完成！你可以自信地去和售货员说 'Hallo' 了。",
  "这波操作很稳，简直比德国的胶水还稳。",
  "这就学完了？不愧是要拿永居的人。",
  "瑞思拜 (Respect)。去喝杯啤酒庆祝一下吧，Prost！"
];

/**
 * Business Logic for the Coach
 * Updated to focus on Time-Based Milestones with Randomized Content
 */
export const getCoachReaction = (progress: UserProgress): CoachReaction => {
  const { streakDays, dailyMinutes } = progress;
  
  // MILESTONE 1: 0 - 5 Minutes (The Roast)
  if (dailyMinutes < 5) {
    const isStreakBroken = streakDays <= 1;
    return {
      base: '🐤',
      expression: isStreakBroken ? '💢' : '😒',
      mood: isStreakBroken ? 'angry' : 'neutral',
      title: isStreakBroken ? '断签警告！' : '你在梦游？',
      message: getRandom(MESSAGES_STAGE_1)
    };
  }

  // MILESTONE 2: 5 - 15 Minutes (Momentum)
  if (dailyMinutes < 15) {
    return {
      base: '🐤',
      expression: '😏',
      mood: 'neutral',
      title: '勉强及格',
      message: getRandom(MESSAGES_STAGE_2)
    };
  }

  // MILESTONE 3: 15 - 29 Minutes (Sprint)
  if (dailyMinutes < 30) {
    return {
      base: '🦅',
      expression: '🔥',
      mood: 'excited',
      title: '火力全开',
      message: getRandom(MESSAGES_STAGE_3)
    };
  }

  // MILESTONE 4: 30+ Minutes (Master)
  return {
    base: '🦉', 
    expression: '👑',
    mood: 'happy',
    title: '德语大神',
    message: getRandom(MESSAGES_STAGE_4)
  };
};
