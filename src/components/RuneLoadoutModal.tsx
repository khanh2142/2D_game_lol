import React from 'react';
import { Sparkles, X } from 'lucide-react';
import { KEYSTONE_ORDER, KEYSTONE_RUNES, type KeystoneRuneId } from '../game/systems/runeLoadoutTypes';

interface RuneLoadoutModalProps {
  selected: KeystoneRuneId;
  onSelect: (id: KeystoneRuneId) => void;
  onClose: () => void;
}

export const RuneLoadoutModal: React.FC<RuneLoadoutModalProps> = ({
  selected,
  onSelect,
  onClose,
}) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-3 backdrop-blur-sm">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-cyan-300/40 bg-[#091120] p-4 text-slate-100 shadow-2xl sm:p-5">
        <div className="mb-4 flex items-center justify-between gap-2">
          <div>
            <h2 className="flex items-center gap-2 text-lg font-bold text-cyan-200">
              <Sparkles className="size-5" />
              Bảng Ngọc Siêu Cấp Runeterra
            </h2>
            <p className="text-xs text-slate-400">Chọn 1 ngọc chủ đạo áp dụng cho mọi chế độ · Mặc định tắt để giữ cân bằng gốc</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng"
            className="flex size-9 items-center justify-center rounded-lg border border-slate-700 bg-slate-900 text-slate-300 hover:border-cyan-300 cursor-pointer"
          >
            <X className="size-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {KEYSTONE_ORDER.map((id) => {
            const rune = KEYSTONE_RUNES[id];
            const active = selected === id;
            return (
              <button
                key={id}
                type="button"
                data-rune-option={id}
                onClick={() => onSelect(id)}
                className={`flex flex-col items-start rounded-lg border p-3 text-left transition-colors cursor-pointer ${
                  active
                    ? 'border-cyan-300 bg-cyan-500/15'
                    : 'border-slate-700 bg-slate-900/65 hover:border-slate-500'
                }`}
              >
                <div className="mb-1 flex w-full items-center justify-between gap-2">
                  <span className="flex items-center gap-2 text-sm font-bold text-slate-100">
                    <span className="inline-block size-3 rounded-full" style={{ backgroundColor: rune.accent }} />
                    {rune.name}
                  </span>
                  {active && (
                    <span className="rounded bg-cyan-400/20 px-1.5 py-0.5 text-[10px] font-bold text-cyan-200">
                      Đang dùng
                    </span>
                  )}
                </div>
                <p className="text-xs leading-relaxed text-slate-300">{rune.summary}</p>
              </button>
            );
          })}
        </div>

        <div className="mt-4 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="min-h-10 rounded-lg bg-cyan-300 px-5 py-2 text-sm font-bold text-slate-950 hover:bg-cyan-200 cursor-pointer"
          >
            Xác nhận
          </button>
        </div>
      </div>
    </div>
  );
};
