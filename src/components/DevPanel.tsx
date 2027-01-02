import { DEV_BOSS_SCENARIOS,DEV_FINAL_ATAKHAN_SCENARIO,type DevBossScenarioId } from '../game/systems/devBossScenarios';
import { REGIONS,REGION_ORDER } from '../game/worldData';
import {isWorldMapDestination} from '../game/systems/worldMapDestination';
import {monsterModelSrc} from '../game/systems/monsterModels';
import { ChevronDown, ChevronUp, Crosshair, Flame, LogOut, RotateCcw, Shield, Swords, Trash2 } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { AnimationInspector } from './AnimationInspector';
import {DevCombatLog} from './DevCombatLog';
import { DevUnitKind, EnemyKind, HudSnapshot, RegionId } from '../game/types';
import type { ChampionKind } from '../game/types';
import {ACTIVE_CHAMPIONS} from '../game/championAvailability';
import { CHAMPION_NAMES, CHAMPION_PORTRAITS, DEV_LEVEL_LIMIT, ENEMY_TEMPLATES, isChampionKind } from '../game/worldData';
import { YONE_SPIRIT_TRAVEL_HINT } from '../game/yone';

interface DevPanelProps {
  hud: HudSnapshot;
  onSelectUnit: (unit: DevUnitKind) => void;
  onStartBossScenario: (id: DevBossScenarioId,cutsceneOnly?:boolean) => boolean|undefined;
  onLeaveBossScenario: () => void;
  onSpawnUnit: () => void;
  onSpawnPracticeLine: (count: 10 | 15) => void;
  onClearUnits: () => void;
  onTriggerAttack: () => void;
  onSelectAnimation: (id:string) => void;
  onUpdateConfig: (opts: {
    level?: number;
    timeScale?: number;
    godMode?: boolean;
    noCooldown?: boolean;
    enemyAiActive?: boolean;
    botGearPreset?: import('../game/systems/devBotGear').DevBotGearPreset;
    regionId?: RegionId;
  }) => void;
  onResetPlayer: () => void;
  onClearLogs: () => void;
  onPanelVisibilityChange: (visible: boolean) => void;
  onExitDevMode: () => void;
}

const CHAMPION_ROSTER = ACTIVE_CHAMPIONS;
export const ENEMY_UNIT_ORDER: EnemyKind[] = [
  ...CHAMPION_ROSTER.map(champion => `${champion}_bot` as const),
  'dummy',
  'wasteland_stalker',
  'wasteland_scout',
  'spirit_wisp',
  'shadow_archer',
  'temple_sentinel',
  'temple_echo',
  'falls_skimmer',
  'falls_channeler',
  'boss_azakana',
  'noxus_trooper',
  'noxus_cannoneer',
  'boss_darius',
  'sand_sentinel',
  'sun_mage',
  'boss_azir',
  'targon_bolor','targon_solar_guard','targon_moon_wisp','targon_star_construct','boss_targon_guardian','ixtal_mist_stalker','ixtal_earth_guard','ixtal_water_weaver','ixtal_axiom_sentinel','boss_ixtal_axiarch','piltover_patrol_warden','piltover_assembly_bot','piltover_evolution_turret','piltover_plaza_guardian','boss_hextech_drake','zaun_sumpworker','zaun_sump_dredger','zaun_chempunk','zaun_experimenter','boss_chemtech_drake','bilgewater_jagged_butcher','bilgewater_powder_monkey','bilgewater_fortune_croaker','bilgewater_jaull_hunter','boss_bilgewater_nautilus','isles_mistwraith','isles_wraithcaller','isles_phantom_prankster','isles_undying','boss_isles_hecarim','void_voidling','void_xersai_hatchling','void_blaster','void_dunebreaker','boss_void_belveth','demacia_vanguard','demacia_mageseeker','demacia_silverwing','demacia_laurent','boss_demacia_galio','freljord_rimefang_wolf','freljord_icevale_archer','freljord_frostguard_thrall','freljord_draklorn_inquisitor','boss_freljord_lissandra',
];

export function devEnemyAvatar(kind:EnemyKind):{src:string;category:'champion'|'boss'|'monster'|'dummy';strip?:boolean}{
 const template=ENEMY_TEMPLATES[kind];
 if(template.botChampion)return {src:CHAMPION_PORTRAITS[template.botChampion],category:template.isBoss?'boss':'champion'};
 if(template.isDummy)return {src:'/assets/dummy/dummy_chibi_transparent.webp',category:'dummy'};
 if(kind==='boss_azakana')return {src:'/assets/bosses/atakhan/portrait.webp',category:'boss'};
 const src=monsterModelSrc(kind);
 if(!src)throw Error('Missing Dev opponent avatar '+kind);
 return {src,category:template.isBoss?'boss':'monster'};
}
const OPPONENT_GROUPS=[{id:'champion',label:'Champion'},{id:'boss',label:'Boss'},{id:'monster',label:'Quái'},{id:'dummy',label:'Bù nhìn'}] as const;
const CATEGORY_BORDER={champion:'border-teal-500',boss:'border-rose-500',monster:'border-slate-500',dummy:'border-slate-300'} as const;
const REGION_OPTIONS: Array<{ id: RegionId; label: string }> = REGION_ORDER.filter(isWorldMapDestination).map(id=>({id,label:REGIONS[id].name}));

export const DevPanel: React.FC<DevPanelProps> = ({
  hud,
  onSelectUnit,
  onStartBossScenario,
  onLeaveBossScenario,
  onSpawnUnit,
  onSpawnPracticeLine,
  onClearUnits,
  onTriggerAttack,
  onSelectAnimation,
  onUpdateConfig,
  onResetPlayer,
  onClearLogs,
  onPanelVisibilityChange,
  onExitDevMode,
}) => {
  const [collapsed, setCollapsed] = useState(Boolean(hud.devBossScenarioId));
  const [scenarioId,setScenarioId]=useState<DevBossScenarioId>(hud.devBossScenarioId??DEV_BOSS_SCENARIOS[0].id);
  const scenario=DEV_BOSS_SCENARIOS.find(s=>s.id===(hud.devBossScenarioId??scenarioId));
  const launchScenario=(cutsceneOnly=false)=>{if(scenario&&onStartBossScenario(scenario.id,cutsceneOnly)){setCollapsed(true);onPanelVisibilityChange(false);}};

  useEffect(() => {
    onPanelVisibilityChange(!collapsed);
  }, [collapsed]);

  const selected = hud.devSelectedUnit;
  const selectedEnemyTemplate = isChampionKind(selected) ? null : ENEMY_TEMPLATES[selected];
  const championName = CHAMPION_NAMES[hud.champion];

  const getEnemyHitKindLabel = (kind: EnemyKind): string => {
    const tmpl = ENEMY_TEMPLATES[kind];
    if (tmpl.botChampion === 'yasuo') return 'Tích Q3, nối E + Q3 và dùng R khi đối thủ trên không';
    if (tmpl.botChampion === 'yone') return 'Dùng khiên W, xuất hồn áp sát và thu hồn kết liễu';
    if (tmpl.botChampion === 'zed') return 'Đánh thường và Phi Tiêu Sắc Lẻm để áp sát mục tiêu';
    if (tmpl.botChampion === 'karma') return 'Giữ khoảng cách, dùng Q bám đuổi và Mantra';
    if (tmpl.botChampion === 'shen') return 'Áp sát bằng E, đánh Kiếm Hồn và dựng vòm chặn đòn';
    if (tmpl.botChampion === 'irelia') return 'Đánh dấu bằng E hoặc R, rồi dùng Q để áp sát và đặt lại hồi chiêu';
    if (tmpl.isDummy) return 'Mục tiêu tập luyện (không phải unit thường · không tấn công)';
    if (tmpl.isBoss || tmpl.attackType === 'leap' || kind === 'noxus_cannoneer' || kind === 'sun_mage') {
      return hud.champion === 'yasuo' ? 'Kỹ năng (có thể kích hoạt khiên Yasuo)' : 'Kỹ năng';
    }
    return hud.champion === 'yasuo' ? 'Đánh thường (có thể kích hoạt khiên Yasuo)' : 'Đánh thường';
  };

  if (collapsed) {
    return (
      <div data-dev-collapsed className="pointer-events-auto fixed top-20 right-4 z-30 flex items-center gap-2">
        <button
          type="button"
          onClick={() => {
            setCollapsed(false);
            onPanelVisibilityChange(true);
          }}
          className="flex items-center gap-2 h-10 px-3.5 border border-teal-400/70 bg-[#090f1c]/95 text-xs font-semibold text-teal-300 hover:bg-slate-900 cursor-pointer"
        >
          <span>Mở Bảng Dev</span>
          <ChevronDown className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={onExitDevMode}
          className="flex items-center gap-1.5 h-10 px-3 border border-slate-700 bg-[#090f1c]/95 text-xs font-medium text-slate-200 hover:border-rose-400/70 hover:text-rose-300 cursor-pointer"
        >
          <LogOut className="h-3.5 w-3.5" />
          <span>Thoát Dev</span>
        </button>
      </div>
    );
  }

  return (
    <aside
      aria-label="Bảng điều khiển Chế độ Dev"
      className="pointer-events-auto fixed top-16 right-4 z-30 flex w-[356px] max-w-[calc(100vw-2rem)] max-h-[calc(100vh-8.5rem)] flex-col border border-slate-700/85 bg-[#090f1c]/94 text-slate-100 shadow-2xl"
    >
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-800 px-3.5 py-2.5 shrink-0">
        <div>
          <div className="font-display text-sm font-bold text-teal-300">Chế Độ Dev · Test Unit</div>
          <div className="text-[11px] text-slate-400">
            Kiểm tra animation & sát thương trực tiếp
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              setCollapsed(true);
              onPanelVisibilityChange(false);
            }}
            aria-label="Thu gọn bảng Dev"
            className="flex h-8 w-8 items-center justify-center border border-slate-700 bg-slate-900 text-slate-300 hover:border-teal-400/70 hover:text-teal-300 cursor-pointer"
          >
            <ChevronUp className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Scrollable Body */}
      <div className="flex-1 overflow-y-auto p-3.5 space-y-4">
        <fieldset className="space-y-2 border border-amber-500/50 bg-amber-950/20 p-2.5" aria-label="Kịch bản boss">
          <legend className="px-1 text-xs font-bold text-amber-200">Kịch bản Boss</legend>
          {hud.devBossScenarioId?<>
            <p className="text-xs font-semibold text-amber-100">{scenario?.label}</p>
            <p className="text-[11px] text-slate-400">{hud.devBossScenarioCompleted?'Đã hoàn thành kịch bản.':'Trận đang tạm dừng khi mở bảng Dev.'} · Không ảnh hưởng save Campaign.</p>
          </>:<>
            <label className="block text-[11px] text-slate-300" htmlFor="dev-boss-scenario">Chọn trận trong Campaign</label>
            <select id="dev-boss-scenario" value={scenarioId} onChange={e=>setScenarioId(e.currentTarget.value as DevBossScenarioId)}
              className="w-full min-h-10 rounded border border-slate-700 bg-slate-950 px-2 text-xs text-slate-100">
              {DEV_BOSS_SCENARIOS.map(s=><option key={s.id} value={s.id}>{s.label}</option>)}
            </select>
            <p className="text-[10px] leading-snug text-slate-400">{scenario?.id===DEV_FINAL_ATAKHAN_SCENARIO?'Vào thẳng trận cuối cùng Yunara và Xin Zhao, không cần đi map hay nói chuyện NPC. Có thể xem riêng cutscene.':<>Cấp đề xuất: {scenario?.recommendedLevel}. Vào đúng map và cơ chế boss của Campaign, không phải sân bot thông thường. Atakhan Cầu Gió có đủ đoạn mở đầu, đồng minh và các pha.</>}</p>
          </>}
          <button type="button" onClick={()=>launchScenario()} className="min-h-10 w-full cursor-pointer rounded border border-amber-300 bg-amber-500 px-2 text-xs font-bold text-slate-950">
            {scenario?.id===DEV_FINAL_ATAKHAN_SCENARIO?(hud.devBossScenarioId?'Đánh lại trận cuối':'Bắt đầu trận cuối'):(hud.devBossScenarioId?'Đánh lại kịch bản':'Bắt đầu kịch bản')}
          </button>
          {scenario?.id===DEV_FINAL_ATAKHAN_SCENARIO&&<button type="button" onClick={()=>launchScenario(true)} className="min-h-9 w-full cursor-pointer rounded border border-amber-500/50 bg-amber-950/40 text-xs text-amber-100">Xem riêng cutscene</button>}
          {hud.devBossScenarioId&&<button type="button" onClick={onLeaveBossScenario} className="min-h-9 w-full cursor-pointer border border-slate-700 bg-slate-900 text-xs text-slate-200">Về sân thử Dev</button>}
        </fieldset>
        {!hud.devBossScenarioId&&<>
        {/* 1. Unit Selector */}
        <div>
          <div className="mb-1.5 flex items-center justify-between text-xs font-semibold text-slate-200">
            <span>Chọn Unit</span>
            <span className="text-[11px] font-normal text-slate-400 font-mono-num">
              Trên sân: {hud.devActiveEnemiesCount}
            </span>
          </div>
          <div className="space-y-2">
            <div role="group" aria-label="Tướng của bạn">
              <p className="mb-1 text-[11px] font-semibold text-slate-400">Tướng của bạn</p>
              <div className="flex flex-wrap gap-1.5">
                {CHAMPION_ROSTER.map(champion => (
                  <button key={champion} type="button" title={CHAMPION_NAMES[champion]}
                    aria-label={CHAMPION_NAMES[champion]} aria-pressed={hud.champion === champion}
                    onClick={() => onSelectUnit(champion)}
                    className={`h-8 w-8 sm:h-9 sm:w-9 overflow-hidden rounded-sm border transition-colors cursor-pointer focus-visible:ring-2 focus-visible:ring-teal-300 ${hud.champion === champion ? 'border-teal-300 ring-1 ring-teal-300' : 'border-slate-700 hover:border-slate-400'}`}>
                    <img src={CHAMPION_PORTRAITS[champion]} alt="" className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            </div>
            <div role="group" aria-label="Đối thủ">
              <p className="mb-1 text-[11px] font-semibold text-slate-400">Đối thủ</p>
              <div className="max-h-56 overflow-y-auto space-y-2 p-0.5 pr-1">
                {OPPONENT_GROUPS.map(group=>{
                  const kinds=ENEMY_UNIT_ORDER.filter(kind=>devEnemyAvatar(kind).category===group.id);
                  if(!kinds.length)return null;
                  return <div key={group.id} role="group" aria-label={group.label} data-dev-opponent-group={group.id}>
                    <div className="mb-0.5 flex items-center gap-1 text-[10px] font-semibold text-slate-400">
                      <span className={`inline-block size-2 rounded-sm border ${CATEGORY_BORDER[group.id]}`}/>{group.label}
                    </div>
                    <div className="grid grid-cols-[repeat(auto-fill,32px)] sm:grid-cols-[repeat(auto-fill,36px)] gap-1">
                      {kinds.map(kind => {
                  const tmpl = ENEMY_TEMPLATES[kind];
                  const active = hud.devSelectedUnit === kind;
                  const avatar = devEnemyAvatar(kind);
                  return (
                    <button key={kind} type="button" title={tmpl.name} aria-label={tmpl.name}
                      aria-pressed={active} onClick={() => onSelectUnit(kind)} data-dev-opponent={kind} data-opponent-category={avatar.category}
                      className={`relative w-8 h-8 sm:w-9 sm:h-9 overflow-hidden rounded-sm border bg-slate-950 transition-colors cursor-pointer focus-visible:ring-2 focus-visible:ring-white ${CATEGORY_BORDER[avatar.category]} ${active?'ring-2 ring-teal-200 brightness-125':'hover:brightness-125'}`}>
                      <img src={avatar.src} alt="" className={avatar.strip?'absolute left-0 top-0 h-full w-[200%] max-w-none object-fill':'h-full w-full object-contain'} />
                    </button>
                  );
                })}

                    </div>
                  </div>;
                })}
              </div>
            </div>
            <div role="group" aria-label="Trang bị bot">
              <p className="mb-1 text-[11px] font-semibold text-slate-400">Trang bị bot</p>
              <div className="grid grid-cols-3 gap-1">
                {([{id:'none',label:'0 item'},{id:'medium',label:'Trung bình'},{id:'high',label:'Cao'}] as const).map(option=>{
                  const active=(hud.devBotGearPreset??'medium')===option.id;
                  return <button key={option.id} type="button" aria-pressed={active} data-dev-gear-preset={option.id}
                    onClick={()=>onUpdateConfig({botGearPreset:option.id})}
                    className={`min-h-8 px-1 text-[11px] font-semibold border cursor-pointer ${active?'border-teal-300 bg-teal-950/70 text-teal-200':'border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-400'}`}>{option.label}</button>;
                })}
              </div>
              <p className="mt-1 text-[10px] text-slate-500">Theo cấp và vai trò bot. 0 item không mang bình.</p>
            </div>
          </div>
        </div>

        {/* 2. Selected Unit Details & Actions */}
        {selectedEnemyTemplate ? (
          <div className="border-t border-slate-800 pt-3 space-y-2.5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="text-xs font-bold text-slate-100">{selectedEnemyTemplate.name}</div>
                <div className="mt-0.5 text-[11px] text-slate-400 font-mono-num">
                  {selectedEnemyTemplate.botChampion
                    ? `${championName} vs ${selectedEnemyTemplate.name}`
                    : `HP ${selectedEnemyTemplate.isDummy ? '∞' : selectedEnemyTemplate.hp} · ATK ${selectedEnemyTemplate.atk} · AP ${selectedEnemyTemplate.magicPower ?? selectedEnemyTemplate.atk} · Tầm ${selectedEnemyTemplate.attackRange}`}
                </div>
                <div className="mt-0.5 text-[11px] text-cyan-300/90">
                  {getEnemyHitKindLabel(hud.devSelectedUnit as EnemyKind)}
                </div>
              </div>
            </div>

            {selectedEnemyTemplate.botChampion && (
              <p className="flex items-center gap-1.5 text-[11px] font-semibold text-amber-300" aria-label="Chế độ bot">
                <Flame className="h-3.5 w-3.5" aria-hidden="true" />
                Bot Thử thách
              </p>
            )}

            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                disabled={selectedEnemyTemplate.isDummy}
                onClick={onTriggerAttack}
                className="col-span-2 flex items-center justify-center gap-1.5 h-9 bg-teal-500 px-3 text-xs font-semibold text-slate-950 transition-colors hover:bg-teal-400 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              >
                <Swords className="h-3.5 w-3.5" />
                <span>{selectedEnemyTemplate.botChampion ? 'Đấu lại' : 'Test Đòn Đánh (Animation + Damage)'}</span>
              </button>

              <button
                type="button"
                onClick={onSpawnUnit}
                className="flex items-center justify-center gap-1.5 h-8 border border-slate-700 bg-slate-900 px-2.5 text-[11px] font-medium text-slate-200 hover:border-teal-400/70 cursor-pointer"
              >
                <Crosshair className="h-3.5 w-3.5 text-teal-300" />
                <span>Triệu hồi thêm</span>
              </button>

              

              <button
                type="button"
                onClick={() => onUpdateConfig({ enemyAiActive: !hud.devEnemyAiActive })}
                className={`flex items-center justify-center gap-1.5 h-8 border px-2.5 text-[11px] font-medium cursor-pointer ${
                  hud.devEnemyAiActive
                    ? 'border-amber-400/80 bg-amber-950/50 text-amber-200'
                    : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-500'
                }`}
              >
                <Flame className="h-3.5 w-3.5" />
                <span>AI Tự đánh: {hud.devEnemyAiActive ? 'Bật' : 'Tắt'}</span>
              </button>

              <button
                type="button"
                onClick={onClearUnits}
                className="flex items-center justify-center gap-1.5 h-8 border border-slate-700 bg-slate-900 px-2.5 text-[11px] font-medium text-rose-300 hover:border-rose-400/70 cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Xóa quái</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="border-t border-slate-800 pt-3 space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-teal-300">{championName} · Cấp {hud.level}</span>
            </div>


            <div className="grid grid-cols-2 gap-1.5">
              <div className="flex items-center justify-center gap-1.5 text-[11px] text-slate-200">
                <kbd className="border border-slate-700 bg-slate-900 px-1.5 font-bold">A</kbd> Đánh thường
              </div>
              <button
                type="button"
                onClick={onSpawnUnit}
                className="flex items-center justify-center gap-1.5 h-8 border border-slate-700 bg-slate-900 px-2.5 text-[11px] font-medium text-slate-200 hover:border-teal-400/70 cursor-pointer"
              >
                <Crosshair className="h-3.5 w-3.5 text-amber-300" />
                <span>Gọi Bù Nhìn</span>
              </button>
            </div>
          </div>
        )}

            {/* Level */}
            <div className="flex items-center justify-between border border-slate-800 bg-slate-900/80 px-2.5 py-1 text-[11px]">
              <span className="text-slate-400">Cấp độ</span>
              <div className="flex items-center gap-1.5 font-mono-num">
                <button
                  type="button"
                  onClick={() => onUpdateConfig({ level: Math.max(1, hud.level - 1) })}
                  className="px-1.5 text-slate-300 hover:text-white cursor-pointer"
                >
                  -
                </button>
                <input key={hud.level} aria-label="Nhập cấp độ Dev" type="number" min={1} max={DEV_LEVEL_LIMIT} step={1} defaultValue={hud.level}
                  className="w-16 border border-slate-700 bg-slate-950 px-1 py-0.5 text-center text-slate-100"
                  onBlur={e=>{const n=Number(e.currentTarget.value);if(e.currentTarget.value!==''&&Number.isFinite(n))onUpdateConfig({level:n});else e.currentTarget.value=String(hud.level);}}
                  onKeyDown={e=>{e.stopPropagation();if(e.key==='Enter')e.currentTarget.blur();}} />
                <button
                  type="button"
                  onClick={() => onUpdateConfig({ level: Math.min(DEV_LEVEL_LIMIT, hud.level + 1) })}
                  className="px-1.5 text-slate-300 hover:text-white cursor-pointer"
                >
                  +
                </button>
              </div>
            </div>

        <AnimationInspector champion={hud.champion} selected={hud.devAnimationOverride} onSelect={onSelectAnimation} />

        <fieldset className="border-t border-slate-800 pt-2" aria-label="Hàng lính tập 1 máu">
          <legend className="pr-2 text-[11px] font-semibold text-teal-200">Hàng lính tập · 1 máu</legend>
          <p className="mb-1.5 text-[10px] text-slate-400">Làng Ionia · Lính đứng yên, dùng hồi chiêu thật</p>
          <div className="flex gap-2">
            {([10, 15] as const).map((count) => (
              <button key={count} type="button" className="h-8 flex-1 cursor-pointer border border-slate-700 bg-slate-900 text-xs text-teal-200 hover:border-teal-400"
                onClick={() => { onSpawnPracticeLine(count); setCollapsed(true); }}>
                {count} lính
              </button>
            ))}
          </div>
        </fieldset>

        </>}
        {/* 3. Playback Speed, Toggles & Arena */}
        <div className="border-t border-slate-800 pt-3 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold text-slate-300">Tốc độ</span>
            <div className="flex items-center gap-1">
              {[0.25, 0.5, 1].map((spd) => (
                <button
                  key={spd}
                  type="button"
                  onClick={() => onUpdateConfig({ timeScale: spd })}
                  className={`px-2 py-0.5 text-[11px] font-mono-num border cursor-pointer ${
                    hud.devTimeScale === spd
                      ? 'border-teal-400 bg-teal-950/70 text-teal-200'
                      : 'border-slate-800 bg-slate-900 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {spd}x
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-1.5">
            <button
              type="button"
              onClick={() => onUpdateConfig({ godMode: !hud.devGodMode })}
              title="Chống tử vong: vẫn nhận sát thương, HP không xuống dưới 1."
              aria-label={hud.devGodMode?'Bất tử bật, giữ tối thiểu 1 HP':'Bất tử tắt'}
              className={`flex items-center justify-center gap-1 h-7 border px-1.5 text-[10px] font-medium cursor-pointer ${
                hud.devGodMode
                  ? 'border-emerald-400/70 bg-emerald-950/50 text-emerald-200'
                  : 'border-slate-800 bg-slate-900 text-slate-400'
              }`}
            >
              <Shield className="h-3 w-3" />
              <span>Bất tử: {hud.devGodMode ? '≥1 HP' : 'Tắt'}</span>
            </button>

            <button
              type="button"
              onClick={() => onUpdateConfig({ noCooldown: !hud.devNoCooldown })}
              title="0 giây hồi chiêu và mana/nội năng vô hạn cho player trong Dev Mode."
              className={`flex items-center justify-center gap-1 h-7 border px-1.5 text-[10px] font-medium cursor-pointer ${
                hud.devNoCooldown
                  ? 'border-sky-400/70 bg-sky-950/50 text-sky-200'
                  : 'border-slate-800 bg-slate-900 text-slate-400'
              }`}
            >
              <span>0s CD: {hud.devNoCooldown ? 'Bật' : 'Tắt'}</span>
            </button>

            <button
              type="button"
              onClick={hud.devBossScenarioId?()=>launchScenario():onResetPlayer}
              className="flex items-center justify-center gap-1 h-7 border border-slate-700 bg-slate-900 px-1.5 text-[10px] font-medium text-slate-200 hover:border-teal-400/70 cursor-pointer"
            >
              <RotateCcw className="h-3 w-3" />
              <span>{hud.devBossScenarioId?'Đánh lại':'Hồi đầy'}</span>
            </button>
          </div>

          {!hud.devBossScenarioId&&<div className="flex flex-wrap gap-1 pt-0.5">
            <p className="w-full text-[10px] text-slate-400">Dịch chuyển: tự do giữa các khu an toàn.</p>
            {REGION_OPTIONS.map((reg) => {
              const blocked=!hud.unlockedRegions.includes(reg.id)||!!hud.bossTravelLockReason||hud.yoneSpiritTimer!==null;
              return (
              <button
                key={reg.id}
                type="button"
                data-dev-teleport-region={reg.id}
                disabled={blocked||hud.regionId===reg.id}
                title={hud.yoneSpiritTimer!==null?YONE_SPIRIT_TRAVEL_HINT:hud.bossTravelLockReason}
                onClick={() => onUpdateConfig({ regionId: reg.id })}
                className={`px-2 py-0.5 text-[10px] border cursor-pointer disabled:cursor-not-allowed disabled:opacity-50 ${
                  hud.regionId === reg.id
                    ? 'border-amber-400/70 bg-amber-950/40 text-amber-200'
                    : 'border-slate-800 bg-slate-900/70 text-slate-400 hover:text-slate-200'
                }`}
              >
                {reg.label}
              </button>
            );})}
          </div>}
        </div>

        {/* 4. Damage Telemetry */}
        <div className="border-t border-slate-800 pt-3 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-200">Thống Kê Sát Thương</span>
            <button
              type="button"
              onClick={onClearLogs}
              className="text-[10px] text-slate-400 hover:text-slate-200 cursor-pointer"
            >
              Xóa log
            </button>
          </div>

          <div className="grid grid-cols-2 gap-1.5 text-[11px] font-mono-num">
            <div className="border border-slate-800 bg-slate-950/70 px-2.5 py-1.5">
              <div className="text-[10px] text-slate-400">Unit gây lên {championName}</div>
              <div className="mt-0.5 font-bold text-rose-300">
                Vừa đánh: {hud.devLastDamageTaken}
              </div>
              <div className="text-[10px] text-slate-400">Tổng: {hud.devTotalDamageTaken}</div>
            </div>
            <div className="border border-slate-800 bg-slate-950/70 px-2.5 py-1.5">
              <div className="text-[10px] text-slate-400">{championName} gây lên Unit</div>
              <div className="mt-0.5 font-bold text-teal-300">
                Vừa đánh: {hud.devLastDamageDealt}
              </div>
              <div className="text-[10px] text-slate-400">Tổng: {hud.devTotalDamageDealt}</div>
            </div>
          </div>

          <p className="text-[10px] text-slate-500">Các số trên: sau khiên, trước giới hạn HP. Timeline dưới: HP thực mất.</p>
          <DevCombatLog logs={hud.devDamageLogs}/>
        </div>
      </div>
    </aside>
  );
};
