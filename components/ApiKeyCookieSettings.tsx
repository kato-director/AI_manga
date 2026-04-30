import React, { useState, useEffect } from 'react';
import {
  clearStoredApiKey,
  getStoredApiKey,
  hasStoredApiKey,
  setStoredApiKey,
} from '../services/apiKeyCookie';

interface ApiKeyCookieSettingsProps {
  /** 保存完了時（ゲート解除やモーダル閉じる） */
  onDone: () => void;
  /** AI Studio 連携がある場合に「別途キー選択」を表示 */
  showAistudio?: boolean;
  onOpenAistudio?: () => Promise<void>;
  compact?: boolean;
}

const ApiKeyCookieSettings: React.FC<ApiKeyCookieSettingsProps> = ({
  onDone,
  showAistudio,
  onOpenAistudio,
  compact,
}) => {
  const [input, setInput] = useState('');
  const [savedHint, setSavedHint] = useState(false);

  useEffect(() => {
    setSavedHint(hasStoredApiKey());
  }, []);

  const handleSave = () => {
    const v = input.trim();
    if (!v) return;
    setStoredApiKey(v);
    setInput('');
    setSavedHint(true);
    onDone();
  };

  const handleClear = () => {
    clearStoredApiKey();
    setSavedHint(false);
    setInput('');
  };

  const masked = () => {
    const k = getStoredApiKey();
    if (!k) return '';
    if (k.length <= 8) return '••••••••';
    return `${k.slice(0, 4)}…${k.slice(-4)}`;
  };

  return (
    <div className={compact ? 'space-y-4' : 'space-y-6 max-w-md w-full'}>
      {!compact && (
        <p className="text-sm text-black/50 leading-relaxed">
          入力したキーはこのブラウザの<strong>クッキー</strong>に保存され、同じPC・同じブラウザならタブを閉じても残ります（別ブラウザや別端末とは共有されません）。
        </p>
      )}
      {savedHint && (
        <p className="text-xs font-bold text-green-700 bg-green-50 border border-green-200 rounded-xl px-4 py-2">
          保存済み: {masked()}
        </p>
      )}
      <div className="space-y-2">
        <label className="text-[10px] font-black text-black/40 uppercase tracking-widest">
          Gemini API キー
        </label>
        <input
          type="password"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSave()}
          placeholder="AIza…"
          autoComplete="off"
          className="w-full text-sm p-3 rounded-xl border border-black/10 focus:outline-none focus:border-black/30 font-mono"
        />
      </div>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={handleSave}
          disabled={!input.trim()}
          className="bg-black text-white px-6 py-2.5 rounded-full text-[10px] font-black uppercase tracking-widest disabled:opacity-30"
        >
          保存
        </button>
        <button
          type="button"
          onClick={handleClear}
          disabled={!hasStoredApiKey()}
          className="bg-white border border-black/15 text-black/70 px-6 py-2.5 rounded-full text-[10px] font-bold uppercase tracking-widest disabled:opacity-30"
        >
          クッキーから削除
        </button>
      </div>
      {showAistudio && onOpenAistudio && (
        <div className="pt-4 border-t border-black/10">
          <p className="text-[10px] text-black/40 mb-2 uppercase tracking-widest font-bold">
            AI Studio 環境の場合
          </p>
          <button
            type="button"
            onClick={async () => {
              await onOpenAistudio();
              onDone();
            }}
            className="w-full bg-white border border-black/10 text-black px-6 py-2.5 rounded-full text-[10px] font-bold"
          >
            AI Studio で API キーを選択
          </button>
        </div>
      )}
    </div>
  );
};

export default ApiKeyCookieSettings;
