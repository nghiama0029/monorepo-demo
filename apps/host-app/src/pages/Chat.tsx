import { useState } from 'react';
import { useLanguage, ROUTES } from '@8386/shared-core';
import { Button } from '@8386/design-system';
import { startNativeSpeechToText } from '@8386/native-bridge';
import { Bar } from 'react-chartjs-2';
import { Mic, Share2, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';

interface ChartDataModel {
  labels: string[];
  datasets: Array<{
    label: string;
    data: number[];
    backgroundColor: string[];
  }>;
}

type ChatMessage =
  | { sender: 'user' | 'ai'; type: 'text'; content: string }
  | { sender: 'ai'; type: 'chart'; content: ChartDataModel }
  | { sender: 'ai'; type: 'table'; content: string[][] };

export default function Chat() {
  const { t } = useLanguage();
  const [sttText, setSttText] = useState<string>('');
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [chatMessage, setChatMessage] = useState<string>('');
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      sender: 'ai',
      type: 'text',
      content:
        'Chào bạn! Mình có thể phân tích tài chính hoặc vẽ biểu đồ giúp bạn.',
    },
  ]);

  // Microphone trigger for Native Speech-to-Text
  const handleSpeechToText = () => {
    setIsRecording(true);
    setSttText('Đang lắng nghe từ thiết bị...');

    startNativeSpeechToText(resultText => {
      setIsRecording(false);
      setSttText(resultText);
      setChatMessage(resultText);
    });
  };

  // Send message helper
  const handleSendMessage = () => {
    if (!chatMessage.trim()) return;

    const userMsg = {
      sender: 'user' as const,
      type: 'text' as const,
      content: chatMessage,
    };
    setMessages(prev => [...prev, userMsg]);

    const lowercase = chatMessage.toLowerCase();
    setChatMessage('');

    setTimeout(() => {
      if (lowercase.includes('biểu đồ') || lowercase.includes('chart')) {
        setMessages(prev => [
          ...prev,
          {
            sender: 'ai',
            type: 'chart',
            content: {
              labels: ['Ăn uống', 'Mua sắm', 'Di chuyển', 'Giải trí'],
              datasets: [
                {
                  label: 'Chi tiêu (triệu VNĐ)',
                  data: [5.2, 3.8, 1.5, 2.7],
                  backgroundColor: ['#141ed2', '#ffda1a', '#ffe148', '#f85454'],
                },
              ],
            },
          },
        ]);
      } else if (lowercase.includes('bảng') || lowercase.includes('table')) {
        setMessages(prev => [
          ...prev,
          {
            sender: 'ai',
            type: 'table',
            content: [
              ['Khoản chi', 'Số tiền (VNĐ)', 'Tỷ lệ %'],
              ['Nhà cửa', '10.000.000', '40%'],
              ['Ăn uống', '5.200.000', '20.8%'],
              ['Khác', '9.800.000', '39.2%'],
            ],
          },
        ]);
      } else {
        setMessages(prev => [
          ...prev,
          {
            sender: 'ai',
            type: 'text',
            content: `Cảm ơn bạn đã hỏi về: "${chatMessage}". Thử gõ "vẽ biểu đồ chi tiêu" hoặc "hiển thị bảng thống kê" để xem demo.`,
          },
        ]);
      }
    }, 800);
  };

  return (
    <div className="flex-1 flex flex-col min-h-0 bg-gray-secondary/5">
      {/* Header Back Button */}
      <div className="bg-white px-4 py-2 border-b border-gray-secondary/15 flex items-center gap-2">
        <Link
          to={ROUTES.HOME}
          className="text-gray-primary hover:text-black-primary"
        >
          <ArrowLeft size={18} />
        </Link>
        <span className="text-xs font-semibold text-gray-primary">
          Quay lại Trang chủ
        </span>
      </div>

      {/* Chat Feed */}
      <main className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg, index) => (
          <div
            key={index}
            className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[85%] rounded-2xl p-3 ${
                msg.sender === 'user'
                  ? 'bg-blue-primary text-white-primary rounded-tr-none'
                  : 'bg-white text-black-primary rounded-tl-none border border-gray-secondary/20 shadow-sm'
              }`}
            >
              {msg.type === 'text' && <p className="text-sm">{msg.content}</p>}

              {msg.type === 'chart' && (
                <div className="mt-2 w-full max-w-[280px]">
                  <p className="text-xs font-semibold mb-2">
                    Biểu đồ chi tiêu mẫu:
                  </p>
                  <Bar
                    data={msg.content}
                    options={{
                      responsive: true,
                      plugins: {
                        legend: { display: false },
                      },
                    }}
                  />
                </div>
              )}

              {msg.type === 'table' && (
                <div className="mt-2 overflow-x-auto">
                  <table className="min-w-full text-xs text-left border-collapse border border-gray-secondary/30">
                    <thead>
                      <tr className="bg-gray-secondary/20">
                        {msg.content[0].map((header: string, i: number) => (
                          <th
                            key={i}
                            className="border border-gray-secondary/30 p-2 font-bold"
                          >
                            {header}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {msg.content
                        .slice(1)
                        .map((row: string[], rIdx: number) => (
                          <tr
                            key={rIdx}
                            className="hover:bg-gray-secondary/10"
                          >
                            {row.map((cell: string, cIdx: number) => (
                              <td
                                key={cIdx}
                                className="border border-gray-secondary/30 p-2"
                              >
                                {cell}
                              </td>
                            ))}
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        ))}
      </main>

      {/* Input Bar */}
      <footer className="p-3 border-t border-gray-secondary/15 bg-white flex flex-col gap-2">
        {sttText && (
          <div className="text-xs text-gray-primary bg-gray-secondary/5 px-2 py-1 rounded flex items-center justify-between">
            <span>{sttText}</span>
            {isRecording && (
              <span className="animate-pulse text-red-primary font-bold">
                ● REC
              </span>
            )}
          </div>
        )}

        <div className="flex items-center gap-2">
          <Button
            onClick={handleSpeechToText}
            className={`p-3 rounded-full transition ${
              isRecording
                ? 'bg-red-primary text-white-primary animate-ping'
                : 'bg-gray-secondary/10 hover:bg-gray-secondary/20 text-gray-primary'
            }`}
            title="Speech to Text via Native Bridge"
          >
            <Mic size={20} />
          </Button>

          <input
            type="text"
            value={chatMessage}
            onChange={e => setChatMessage(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleSendMessage()}
            placeholder={t('common.placeholder_message')}
            className="flex-1 bg-gray-secondary/10 border-0 rounded-full px-4 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-blue-primary"
          />

          <Button
            onClick={handleSendMessage}
            className="bg-blue-primary text-white-primary rounded-full p-2.5 hover:opacity-90 transition"
          >
            <Share2
              size={18}
              className="transform rotate-90"
            />
          </Button>
        </div>
      </footer>
    </div>
  );
}
