import { useEffect, useState } from 'react';
import { Wallet, Save, Percent } from 'lucide-react';
import { api } from '../../lib/api';

export default function AdminCommission() {
  const [setting, setSetting] = useState<any>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.commissions.getSetting().then(r => r.success && setSetting(r.data));
  }, []);

  if (!setting) return <div>加载中...</div>;

  const updateDefault = (v: number) => setSetting({ ...setting, defaultRate: v });
  const updateCategory = (cat: string, v: number) => {
    setSetting({ ...setting, categoryRates: { ...setting.categoryRates, [cat]: v } });
  };

  const handleSave = async () => {
    setSaving(true);
    await api.commissions.updateSetting(setting);
    setTimeout(() => setSaving(false), 800);
  };

  return (
    <div className="space-y-6 animate-fade-in max-w-4xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-serif font-bold flex items-center gap-2">
            <Wallet size={24} className="text-accent-500" /> 分销佣金设置
          </h1>
          <p className="text-slate2 mt-1">配置各课程分类的推广佣金比例，每月1号自动结算</p>
        </div>
        <button onClick={handleSave} disabled={saving} className="btn-primary flex items-center gap-2 disabled:opacity-60">
          <Save size={16} className={saving ? 'animate-spin' : ''} /> 保存设置
        </button>
      </div>

      <div className="card p-6">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 rounded-xl bg-accent-100 text-accent-600 flex items-center justify-center">
            <Percent size={20} />
          </div>
          <div>
            <h3 className="font-serif font-bold text-lg">默认佣金比例</h3>
            <p className="text-sm text-slate2">未单独配置的分类将使用此默认比例</p>
          </div>
        </div>

        <div className="flex items-end gap-4">
          <div className="flex-1">
            <label className="label">默认佣金比例（%）</label>
            <input type="number" min="0" max="50" step="0.5"
              value={Math.round(setting.defaultRate * 100)}
              onChange={e => updateDefault(+e.target.value / 100)}
              className="input-field" />
          </div>
          <div className="w-40 p-4 bg-accent-50 rounded-xl text-center">
            <div className="text-xs text-slate2">当前比例</div>
            <div className="text-3xl font-serif font-bold text-accent-600">{Math.round(setting.defaultRate * 100)}%</div>
          </div>
        </div>
      </div>

      <div className="card p-6">
        <h3 className="font-serif font-bold text-lg mb-5">分类佣金配置</h3>
        <div className="grid grid-cols-2 gap-4">
          {Object.entries(setting.categoryRates).map(([cat, rate]: any) => (
            <div key={cat} className="p-4 bg-stone-50 rounded-xl">
              <div className="flex items-center justify-between mb-3">
                <span className="font-medium">{cat}</span>
                <span className="text-accent-600 font-bold text-lg">{Math.round(rate * 100)}%</span>
              </div>
              <input type="range" min="0" max="30" step="0.5"
                value={Math.round(rate * 100)}
                onChange={e => updateCategory(cat, +e.target.value / 100)}
                className="w-full accent-accent-500" />
              <div className="flex justify-between text-xs text-slate2 mt-1">
                <span>0%</span>
                <span>15%</span>
                <span>30%</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="card p-6 bg-gradient-to-br from-primary-50 to-accent-50">
        <h3 className="font-serif font-bold text-lg mb-4">佣金结算规则</h3>
        <ul className="space-y-2 text-sm text-primary-700">
          <li className="flex items-start gap-2">
            <span className="text-accent-500">•</span>
            学员通过推广链接报名课程后，系统自动按配置比例计算佣金
          </li>
          <li className="flex items-start gap-2">
            <span className="text-accent-500">•</span>
            佣金金额 = 课程实付价格 × 对应分类佣金比例
          </li>
          <li className="flex items-start gap-2">
            <span className="text-accent-500">•</span>
            每月1号系统自动生成上月佣金明细，推送给财务主管审核结算
          </li>
          <li className="flex items-start gap-2">
            <span className="text-accent-500">•</span>
            发生退课时，对应佣金将从推广员账户中扣除
          </li>
        </ul>
      </div>
    </div>
  );
}
