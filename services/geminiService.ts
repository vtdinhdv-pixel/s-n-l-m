
import { GoogleGenAI, Type } from "@google/genai";
import { StudentProfile, CareerSuggestion } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || "" });

export const analyzeCareer = async (profile: StudentProfile): Promise<{ suggestions: CareerSuggestion[], reasoning: string }> => {
  const prompt = `
    Hãy đóng vai một chuyên gia tư vấn hướng nghiệp có hiểu biết sâu sắc về văn hóa, kinh tế và giáo dục vùng cao Việt Nam.
    Phân tích hồ sơ học sinh sau và đề xuất 3 định hướng nghề nghiệp phù hợp nhất.
    
    Hồ sơ học sinh:
    - Họ tên: ${profile.fullName}
    - Dân tộc: ${profile.ethnicity}
    - Địa phương: ${profile.location}
    - Sở thích: ${profile.interests.join(", ")}
    - Năng lực: ${profile.strengths.join(", ")}
    - Hoàn cảnh gia đình: ${profile.familyCondition}
    - Bối cảnh sinh kế địa phương: ${profile.localLivelihoodContext}

    Yêu cầu:
    1. Đề xuất nghề nghiệp phải thực tế, ưu tiên các nghề có thể phát triển tại địa phương (du lịch cộng đồng, nông nghiệp công nghệ cao, dược liệu, bảo tồn văn hóa) hoặc các ngành nghề mà Nhà nước đang ưu tiên đào tạo cho thanh niên dân tộc thiểu số.
    2. Chỉ rõ lộ trình học tập (trường nghề, cao đẳng hay đại học) và các chính sách hỗ trợ/học bổng nếu có.
    3. Phải tính đến yếu tố văn hóa bản địa để nghề nghiệp không tách rời cộng đồng.
  `;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          suggestions: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                description: { type: Type.STRING },
                relevanceReason: { type: Type.STRING },
                educationPath: { type: Type.STRING },
                localOpportunities: { type: Type.ARRAY, items: { type: Type.STRING } },
                risksAndChallenges: { type: Type.STRING }
              },
              required: ["title", "description", "relevanceReason", "educationPath", "localOpportunities"]
            }
          },
          reasoning: { type: Type.STRING }
        },
        required: ["suggestions", "reasoning"]
      }
    }
  });

  return JSON.parse(response.text);
};
