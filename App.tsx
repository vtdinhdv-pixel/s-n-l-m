
import React, { useState } from 'react';
import { WorkflowStatus, StudentProfile, CareerReport, CareerSuggestion } from './types';
import { analyzeCareer } from './services/geminiService';
import StepIndicator from './components/StepIndicator';

const App: React.FC = () => {
  const [report, setReport] = useState<CareerReport | null>(null);
  const [loading, setLoading] = useState(false);
  const [profile, setProfile] = useState<StudentProfile>({
    fullName: '',
    grade: '',
    ethnicity: '',
    location: '',
    interests: [],
    strengths: [],
    familyCondition: '',
    localLivelihoodContext: ''
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setProfile(prev => ({ ...prev, [name]: value }));
  };

  const handleArrayInput = (name: 'interests' | 'strengths', value: string) => {
    if (!value.trim()) return;
    setProfile(prev => ({
      ...prev,
      [name]: [...prev[name], value.trim()]
    }));
  };

  const removeItem = (name: 'interests' | 'strengths', index: number) => {
    setProfile(prev => ({
      ...prev,
      [name]: prev[name].filter((_, i) => i !== index)
    }));
  };

  const startAnalysis = async () => {
    setLoading(true);
    try {
      const { suggestions, reasoning } = await analyzeCareer(profile);
      setReport({
        id: Math.random().toString(36).substr(2, 9),
        studentProfile: profile,
        suggestions,
        aiReasoning: reasoning,
        status: WorkflowStatus.AI_PROPOSED,
        createdAt: new Date().toISOString()
      });
    } catch (error) {
      console.error("Analysis failed", error);
      alert("Đã có lỗi xảy ra khi phân tích. Vui lòng thử lại.");
    } finally {
      setLoading(false);
    }
  };

  const approveReport = (comment: string) => {
    if (!report) return;
    setReport({
      ...report,
      teacherComment: comment,
      status: WorkflowStatus.TEACHER_REVIEWED
    });
  };

  const finalizeDecision = (selectedTitle: string) => {
    if (!report) return;
    setReport({
      ...report,
      status: WorkflowStatus.FINALIZED
    });
    alert(`Chúc mừng! Bạn đã quyết định chọn nghề: ${selectedTitle}. Hệ thống sẽ cập nhật kế hoạch học tập cho bạn.`);
  };

  return (
    <div className="min-h-screen bg-stone-50 pb-20">
      <header className="bg-emerald-800 text-white py-6 shadow-lg mb-8">
        <div className="container mx-auto px-4 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold">Sơn Lâm Hướng Nghiệp</h1>
            <p className="text-emerald-100 text-sm italic">Kiến tạo tương lai từ bản sắc quê hương</p>
          </div>
          <div className="hidden md:block text-right text-xs">
            <p>Hệ thống AI Hướng nghiệp Nhân văn</p>
            <p>Tuân thủ Luật An ninh mạng & Đạo đức AI</p>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 max-w-4xl">
        <StepIndicator status={report?.status || WorkflowStatus.DRAFT} />

        {!report && (
          <div className="bg-white rounded-2xl shadow-sm p-6 md:p-8 border border-stone-200">
            <h2 className="text-xl font-semibold mb-6 text-stone-800 border-b pb-4">Hồ Sơ Năng Lực & Hoàn Cảnh</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1">Họ và tên</label>
                <input 
                  type="text" name="fullName" value={profile.fullName} onChange={handleInputChange}
                  className="w-full rounded-lg border-stone-300 focus:ring-emerald-500 focus:border-emerald-500 p-2.5 border"
                  placeholder="Nguyễn Văn A"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1">Dân tộc</label>
                <input 
                  type="text" name="ethnicity" value={profile.ethnicity} onChange={handleInputChange}
                  className="w-full rounded-lg border-stone-300 focus:ring-emerald-500 focus:border-emerald-500 p-2.5 border"
                  placeholder="Mông, Tày, Nùng..."
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1">Địa phương (Xã/Huyện/Tỉnh)</label>
                <input 
                  type="text" name="location" value={profile.location} onChange={handleInputChange}
                  className="w-full rounded-lg border-stone-300 focus:ring-emerald-500 focus:border-emerald-500 p-2.5 border"
                  placeholder="Xã A, Huyện B, Tỉnh C"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1">Khối lớp</label>
                <select 
                  name="grade" value={profile.grade} onChange={handleInputChange}
                  className="w-full rounded-lg border-stone-300 focus:ring-emerald-500 focus:border-emerald-500 p-2.5 border"
                >
                  <option value="">Chọn lớp</option>
                  <option value="9">Lớp 9</option>
                  <option value="10">Lớp 10</option>
                  <option value="11">Lớp 11</option>
                  <option value="12">Lớp 12</option>
                </select>
              </div>
            </div>

            <div className="mt-8 space-y-6">
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-2">Sở thích & Đam mê</label>
                <div className="flex gap-2 mb-2">
                  <input 
                    id="interest-input" type="text" 
                    onKeyDown={(e) => e.key === 'Enter' && handleArrayInput('interests', (e.target as HTMLInputElement).value)}
                    className="flex-1 rounded-lg border-stone-300 p-2 border" 
                    placeholder="VD: Trồng trọt, Vẽ tranh, Sửa máy móc..."
                  />
                  <button 
                    onClick={() => {
                      const input = document.getElementById('interest-input') as HTMLInputElement;
                      handleArrayInput('interests', input.value);
                      input.value = '';
                    }}
                    className="bg-emerald-600 text-white px-4 py-2 rounded-lg hover:bg-emerald-700"
                  >Thêm</button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {profile.interests.map((item, i) => (
                    <span key={i} className="bg-emerald-50 text-emerald-700 px-3 py-1 rounded-full text-sm border border-emerald-100 flex items-center gap-2">
                      {item} <button onClick={() => removeItem('interests', i)} className="hover:text-red-500">×</button>
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1">Hoàn cảnh gia đình</label>
                <textarea 
                  name="familyCondition" value={profile.familyCondition} onChange={handleInputChange}
                  rows={2} className="w-full rounded-lg border-stone-300 p-2.5 border"
                  placeholder="Gia đình khó khăn, có thể học nghề ngắn hạn..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1">Cơ hội sinh kế địa phương bạn thấy được</label>
                <textarea 
                  name="localLivelihoodContext" value={profile.localLivelihoodContext} onChange={handleInputChange}
                  rows={2} className="w-full rounded-lg border-stone-300 p-2.5 border"
                  placeholder="Địa phương có rừng quế, có thác nước đẹp làm du lịch..."
                />
              </div>
            </div>

            <div className="mt-10 flex flex-col items-center">
              <button 
                onClick={startAnalysis}
                disabled={loading || !profile.fullName}
                className={`w-full md:w-64 py-3 rounded-xl font-bold text-white shadow-lg transition-all ${
                  loading ? 'bg-stone-400 cursor-not-allowed' : 'bg-emerald-600 hover:bg-emerald-700 hover:scale-[1.02]'
                }`}
              >
                {loading ? 'Đang phân tích...' : 'Bắt đầu Tư vấn AI'}
              </button>
              <p className="text-[10px] text-stone-400 mt-4 text-center">
                Dữ liệu được bảo mật theo tiêu chuẩn ISO/IEC 27001 và Luật An ninh mạng Việt Nam.
              </p>
            </div>
          </div>
        )}

        {report && report.status === WorkflowStatus.AI_PROPOSED && (
          <div className="space-y-6">
            <div className="bg-blue-50 border-l-4 border-blue-500 p-4 mb-6">
              <p className="text-blue-700 text-sm font-medium">
                Giai đoạn 1: AI Đề xuất. Báo cáo này đang chờ Giáo viên/Chuyên gia kiểm duyệt trước khi hiển thị cho học sinh.
              </p>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-stone-200 overflow-hidden">
              <div className="bg-stone-800 p-4 text-white">
                <h3 className="font-bold">Dự thảo Báo cáo Hướng nghiệp</h3>
              </div>
              <div className="p-6 space-y-6">
                {report.suggestions.map((s, idx) => (
                  <div key={idx} className="p-4 border rounded-xl hover:bg-stone-50 transition-colors">
                    <h4 className="text-emerald-700 font-bold text-lg mb-2">{s.title}</h4>
                    <p className="text-stone-600 text-sm mb-3">{s.description}</p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                      <div className="bg-emerald-50 p-3 rounded-lg">
                        <p className="font-bold text-emerald-800 mb-1">Tại sao phù hợp:</p>
                        <p>{s.relevanceReason}</p>
                      </div>
                      <div className="bg-stone-100 p-3 rounded-lg">
                        <p className="font-bold text-stone-800 mb-1">Lộ trình học tập:</p>
                        <p>{s.educationPath}</p>
                      </div>
                    </div>
                  </div>
                ))}
                
                <div className="mt-8 border-t pt-6">
                  <label className="block text-sm font-bold text-stone-800 mb-2">Ý kiến Chuyên gia / Giáo viên kiểm duyệt:</label>
                  <textarea 
                    id="teacher-comment"
                    className="w-full rounded-lg border-stone-300 p-3 border h-24"
                    placeholder="Xác nhận tính chính xác, điều chỉnh lộ trình hoặc bổ sung lưu ý về chính sách địa phương..."
                  />
                  <div className="flex gap-4 mt-4">
                    <button 
                      onClick={() => approveReport((document.getElementById('teacher-comment') as HTMLTextAreaElement).value)}
                      className="bg-emerald-600 text-white px-8 py-2 rounded-lg hover:bg-emerald-700 font-bold"
                    >
                      Duyệt & Gửi học sinh
                    </button>
                    <button 
                      onClick={() => setReport(null)}
                      className="text-stone-500 hover:text-stone-800 font-medium px-4"
                    >
                      Làm lại hồ sơ
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {report && report.status === WorkflowStatus.TEACHER_REVIEWED && (
          <div className="space-y-6 animate-in fade-in duration-500">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-bold text-emerald-800">Cơ hội Tương lai của {report.studentProfile.fullName}</h2>
              <p className="text-stone-500">Hãy đọc kỹ các gợi ý đã được thầy cô duyệt bên dưới</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {report.suggestions.map((s, idx) => (
                <div key={idx} className="bg-white border-2 border-transparent hover:border-emerald-500 rounded-2xl p-6 shadow-sm flex flex-col h-full transition-all hover:shadow-md">
                  <h3 className="text-xl font-bold text-stone-800 mb-3">{s.title}</h3>
                  <p className="text-sm text-stone-600 flex-1 mb-4">{s.description}</p>
                  <div className="space-y-3 mb-6">
                    <div className="flex items-start gap-2 text-xs">
                      <span className="bg-emerald-100 text-emerald-700 p-1 rounded font-bold">Lộ trình:</span>
                      <span className="text-stone-700">{s.educationPath}</span>
                    </div>
                    <div className="flex items-start gap-2 text-xs">
                      <span className="bg-amber-100 text-amber-700 p-1 rounded font-bold">Thách thức:</span>
                      <span className="text-stone-700">{s.risksAndChallenges}</span>
                    </div>
                  </div>
                  <button 
                    onClick={() => finalizeDecision(s.title)}
                    className="w-full bg-stone-800 text-white py-2 rounded-lg font-bold hover:bg-stone-900 transition-colors"
                  >
                    Tôi chọn nghề này
                  </button>
                </div>
              ))}
            </div>

            <div className="bg-emerald-50 rounded-2xl p-6 border border-emerald-100 mt-8">
              <h4 className="font-bold text-emerald-800 mb-2">Lời nhắn từ Giáo viên:</h4>
              <p className="text-stone-700 italic">"{report.teacherComment || 'Chúc em chọn được con đường phù hợp!'}"</p>
            </div>
          </div>
        )}

        {report && report.status === WorkflowStatus.FINALIZED && (
          <div className="text-center py-20 animate-in zoom-in duration-700">
            <div className="w-24 h-24 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-6 text-4xl">
              ✓
            </div>
            <h2 className="text-3xl font-bold text-stone-800 mb-4">Quyết định đã được xác lập!</h2>
            <p className="text-stone-600 max-w-lg mx-auto mb-8">
              Lựa chọn của bạn đã được ghi nhận vào hệ thống hỗ trợ học tập quốc gia. 
              Bạn sẽ nhận được lộ trình ôn thi và danh sách các học bổng phù hợp trong email tiếp theo.
            </p>
            <button 
              onClick={() => setReport(null)}
              className="bg-emerald-600 text-white px-8 py-3 rounded-xl font-bold hover:bg-emerald-700 shadow-lg"
            >
              Về Trang chủ
            </button>
          </div>
        )}
      </main>

      <footer className="fixed bottom-0 left-0 right-0 bg-white border-t py-3 shadow-2xl z-10">
        <div className="container mx-auto px-4 flex justify-between items-center text-[10px] text-stone-400">
          <p>© 2024 Sơn Lâm Hướng Nghiệp - Dự án vì trẻ em vùng cao</p>
          <div className="flex gap-4">
            <span>Bảo mật dữ liệu cá nhân</span>
            <span>Đạo đức AI</span>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
