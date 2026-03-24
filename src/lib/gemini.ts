import type { AIRecommendation, FocusSession, UserProfile } from '@/types';

const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent';

export async function getAIRecommendation(
  profile: UserProfile,
  sessions: FocusSession[],
  goal: string,
  plannedDuration: number
): Promise<AIRecommendation> {
  const apiKey = process.env.GEMINI_API_KEY;
  
  if (!apiKey) {
    return getDefaultRecommendation(profile, goal, plannedDuration);
  }

  const prompt = buildRecommendationPrompt(profile, sessions, goal, plannedDuration);

  try {
    const response = await fetch(`${GEMINI_API_URL}?key=${apiKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { maxOutputTokens: 500, temperature: 0.7 }
      })
    });

    if (!response.ok) {
      throw new Error('Gemini API error');
    }

    const data = await response.json();
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
    return parseRecommendation(text, plannedDuration);
  } catch (error) {
    console.error('Gemini API error:', error);
    return getDefaultRecommendation(profile, goal, plannedDuration);
  }
}

function buildRecommendationPrompt(
  profile: UserProfile,
  sessions: FocusSession[],
  goal: string,
  plannedDuration: number
): string {
  const sessionHistory = sessions.slice(0, 10).map(s => 
    `- ${s.goal}: ${s.planned_duration}分钟, 完成率 ${s.completed ? '100%' : Math.round(s.actual_duration / s.planned_duration * 100) + '%'}`
  ).join('\n');

  return `你是 Flow AI 的专注顾问。

用户信息：
- 晨型/夜型：${profile.morning_person ? '晨型人' : '夜型人'}
- 默认专注时长：${profile.default_duration}分钟
- 任务类型：${profile.task_types?.join(', ') || '未设置'}
- 过去专注记录：
${sessionHistory || '暂无历史记录'}

用户当前任务：${goal}
目标专注时长：${plannedDuration} 分钟

请分析用户历史数据，生成以下推荐（回复简洁，不超过 100 字）：
1. 时段推荐：最佳专注时段及理由
2. 时长推荐：适合这个任务的专注时长（分钟）
3. 一个小技巧：帮助用户更好地完成这个任务

请用JSON格式回复：
{
  "time_recommendation": "...",
  "duration_recommendation": 数字,
  "reasoning": "...",
  "tip": "..."
}`;
}

function parseRecommendation(text: string, defaultDuration: number): AIRecommendation {
  try {
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0]);
      return {
        time_recommendation: parsed.time_recommendation || '根据你的节奏来安排',
        duration_recommendation: parsed.duration_recommendation || defaultDuration,
        reasoning: parsed.reasoning || '',
        tip: parsed.tip || '专注当下，一次只做一件事'
      };
    }
  } catch (e) {
    console.error('Parse error:', e);
  }
  
  return getDefaultRecommendation(null, '', defaultDuration);
}

function getDefaultRecommendation(profile: UserProfile | null, goal: string, plannedDuration: number): AIRecommendation {
  const hour = new Date().getHours();
  let timeRec = '下午 2-4 点';
  
  if (hour >= 6 && hour < 12) timeRec = '上午时段，状态良好';
  else if (hour >= 12 && hour < 18) timeRec = '下午时段，适合专注';
  else if (hour >= 18 && hour < 22) timeRec = '晚上时段，适合深度工作';

  return {
    time_recommendation: timeRec,
    duration_recommendation: plannedDuration || 25,
    reasoning: profile?.morning_person ? '作为晨型人，建议早起后立即开始' : '你的最佳状态在下午和晚上',
    tip: '专注当下，一次只做一件事'
  };
}
