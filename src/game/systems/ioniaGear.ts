import type { PlayerSaveData, RestHubId } from '../types';

/** Every equipment item has exactly one campaign shop region. */
export type GearShopRegion = 'ionia_village' | RestHubId;

export const IONIA_GEAR = {
  arcaneHand:{title:'Bàn Tay Hỏa Tiễn',cost:0,arcaneCost:1,slot:'arcane',attack:0,defense:0,shopRegion:'rest_zaun',merchant:'merchant_arelia',icon:'/assets/items/arcane-rocket-hand.webp',minLevel:20},
  arcaneOri:{title:'Khối Cầu Ori',cost:0,arcaneCost:1,slot:'arcane',attack:0,defense:0,shopRegion:'rest_zaun',merchant:'merchant_arelia',icon:'/assets/items/arcane-ori-orb.webp',minLevel:20},
  hextechGunblade: {title:'Kiếm Súng Hextech',cost:0,hextechCost:300,slot:'hextech',attack:45,defense:0,magicPower:90,omnivamp:.15,shopRegion:'rest_piltover',merchant:'merchant_arelia',icon:'/assets/items/hextech-gunblade.png',minLevel:20},
  hextechGlp: {title:'Súng Băng Hextech GLP-800',cost:0,hextechCost:300,slot:'hextech',attack:0,defense:0,magicPower:80,skillHaste:10,maxMana:600,shopRegion:'rest_piltover',merchant:'merchant_arelia',icon:'/assets/items/hextech-glp.png',minLevel:20},
  hextechRevolver: {title:'Súng Lục Hextech',cost:0,hextechCost:100,slot:'hextech',attack:0,defense:0,magicPower:40,shopRegion:'rest_piltover',merchant:'merchant_arelia',icon:'/assets/items/hextech-revolver.png',minLevel:15},
  hextechProtobelt: {title:'Đai Tên Lửa Hextech',cost:0,hextechCost:300,slot:'hextech',attack:0,defense:0,magicPower:60,skillHaste:10,maxHp:300,shopRegion:'rest_piltover',merchant:'merchant_arelia',icon:'/assets/items/hextech-protobelt.png',minLevel:20},
  hextechAlternator: {title:'Máy Phát Hextech',cost:0,hextechCost:100,slot:'hextech',attack:0,defense:0,magicPower:45,shopRegion:'rest_piltover',merchant:'merchant_arelia',icon:'/assets/items/hextech-alternator.png',minLevel:15},
  doranBlade: { title: 'Kiếm Doran', cost: 450, slot: 'starter', attack: 10, defense: 0, shopRegion: 'ionia_village', merchant: 'merchant_irelia', icon: '/assets/items/doran-blade.png', minLevel: 3, omnivamp: 0.025 },
  doranRing: { title: 'Nhẫn Doran', cost: 450, slot: 'starter', attack: 0, defense: 0, magicPower: 10, shopRegion: 'ionia_village', merchant: 'merchant_arelia', icon: '/assets/items/doran-ring.png', minLevel: 3 },
  doran: { title: 'Khiên Doran', cost: 450, slot: 'starter', attack: 0, defense: 3, shopRegion: 'ionia_village', merchant: 'merchant_shen', icon: '/assets/items/doran-shield.png', minLevel: 3 },
  boots: { title: 'Giày thường', cost: 400, slot: 'boots', attack: 0, defense: 0, moveSpeed: 10, shopRegion: 'ionia_village', merchant: 'merchant_hayun', icon: '/assets/items/boots.png', minLevel: 3 },
  bootsGlutton: { title: 'Giày Phàm Ăn', cost: 1400, slot: 'boots', attack: 0, defense: 0, moveSpeed: 25, shopRegion: 'ionia_village', merchant: 'merchant_hayun', icon: '/assets/items/boots-glutton.png', minLevel: 10 },
  bootsInsight: { skillHaste: 5, title: 'Giày Khai Sáng', cost: 1400, slot: 'boots', attack: 0, defense: 0, moveSpeed: 25, shopRegion: 'ionia_village', merchant: 'merchant_hayun', icon: '/assets/items/boots-insight.png', minLevel: 10 },
  bootsAgility: { title: 'Giày Nhanh Nhẹn', cost: 1400, slot: 'boots', attack: 0, defense: 0, moveSpeed: 25, shopRegion: 'ionia_village', merchant: 'merchant_hayun', icon: '/assets/items/boots-agility.png', minLevel: 10 },
  bootsImmortal: { title: 'Giày Bất Tử', cost: 1400, slot: 'boots', attack: 0, defense: 0, moveSpeed: 25, shopRegion: 'ionia_village', merchant: 'merchant_hayun', icon: '/assets/items/boots-immortal.png', minLevel: 10 },
  bootsSilver: { title: 'Giày Bạc', cost: 1400, slot: 'boots', attack: 0, defense: 0, moveSpeed: 30, shopRegion: 'ionia_village', merchant: 'merchant_hayun', icon: '/assets/items/boots-silver.png', minLevel: 10 },
  scythe: { title: 'Lưỡi hái', cost: 650, slot: 'advanced', attack: 15, defense: 0, shopRegion: 'ionia_village', merchant: 'merchant_irelia', icon: '/assets/items/scythe.png', minLevel: 10, monsterGold: 4, bossGold: 12 },
  darkSeal: { title: 'Phong ấn hắc ám', cost: 650, slot: 'advanced', attack: 0, defense: 0, magicPower: 15, maxHp: 50, shopRegion: 'ionia_village', merchant: 'merchant_arelia', icon: '/assets/items/dark-seal.png', minLevel: 10 },
  blastingWand: { title: 'Gậy Bùng Nổ', cost: 1400, slot: 'blastingWand', attack: 0, defense: 0, magicPower: 45, shopRegion: 'ionia_village', merchant: 'merchant_arelia', icon: '/assets/items/blasting-wand.png', minLevel: 15 },
  aetherWisp: { title: 'Linh Hồn Lạc Lõng', cost: 1200, slot: 'aetherWisp', attack: 0, defense: 0, magicPower: 30, moveSpeedPercent: .04, shopRegion: 'ionia_village', merchant: 'merchant_arelia', icon: '/assets/items/aether-wisp.png', minLevel: 15 },
  oldBook: { title: 'Sách Cũ', cost: 600, slot: 'oldBook', attack: 0, defense: 0, magicPower: 20, shopRegion: 'ionia_village', merchant: 'merchant_arelia', icon: '/assets/items/old-book.png', minLevel: 10 },
  glowingDust: { title: 'Bụi Lấp Lánh', cost: 400, slot: 'glowingDust', attack: 0, defense: 0, skillHaste: 5, shopRegion: 'ionia_village', merchant: 'merchant_arelia', icon: '/assets/items/glowing-dust.png', minLevel: 10 },
  demonBook: { skillHaste: 10, title: 'Sách Quỷ', cost: 1400, slot: 'demonBook', attack: 0, defense: 0, magicPower: 25, shopRegion: 'ionia_village', merchant: 'merchant_arelia', icon: '/assets/items/demon-book.png', minLevel: 10 },
  silkArmor: { title: 'Giáp Lụa', cost: 600, slot: 'silkArmor', attack: 0, defense: 0, armor: 15, shopRegion: 'ionia_village', merchant: 'merchant_shen', icon: '/assets/items/silk-armor.png', minLevel: 10 },
  clothRobe: { title: 'Áo Vải', cost: 600, slot: 'clothRobe', attack: 0, defense: 0, magicResist: 15, shopRegion: 'ionia_village', merchant: 'merchant_shen', icon: '/assets/items/cloth-robe.png', minLevel: 10 },
  giantsBelt: { title:'Đai Khổng Lồ',cost:1300,slot:'giantsBelt',attack:0,defense:0,maxHp:300,shopRegion: 'ionia_village', merchant: 'merchant_shen',icon:'/assets/items/giants-belt.png',minLevel:15 },
  jaksho: { title:'Vỏ Bọc Thích Nghi',cost:5000,slot:'jaksho',attack:0,defense:0,maxHp:350,armor:45,magicResist:45,shopRegion: 'ionia_village', merchant: 'merchant_shen',icon:'/assets/items/jaksho.png',minLevel:20 },
  unendingDespair: { title:'Áo Choàng Diệt Vong', cost:5000, slot:'unendingDespair', attack:0, defense:0, maxHp:400, armor:50, skillHaste:15, shopRegion: 'ionia_village', merchant: 'merchant_shen', icon:'/assets/items/unending-despair.png', minLevel:20 },
  bamisCinder: { title:'Tàn Tích Bami', cost:1300, slot:'bamisCinder', attack:0, defense:0, maxHp:150, skillHaste:5, shopRegion: 'ionia_village', merchant: 'merchant_shen', icon:'/assets/items/bamis-cinder.png', minLevel:15 },
  sunfireAegis: { title:'Khiên Thái Dương', cost:5000, slot:'sunfireAegis', attack:0, defense:0, maxHp:350, armor:50, skillHaste:10, shopRegion: 'ionia_village', merchant: 'merchant_shen', icon:'/assets/items/sunfire-aegis.png', minLevel:20 },
  deadMansPlate: { title: 'Giáp Liệt Sĩ', cost: 4500, slot: 'deadMansPlate', attack: 0, defense: 0, maxHp: 350, armor: 55, moveSpeedPercent: .04, shopRegion: 'ionia_village', merchant: 'merchant_shen', icon: '/assets/items/dead-mans-plate.png', minLevel: 20 },
  swiftBelt: { title: 'Đai Thanh Thoát', cost: 1000, slot: 'swiftBelt', attack: 0, defense: 0, maxHp: 200, moveSpeedPercent: .04, shopRegion: 'ionia_village', merchant: 'merchant_shen', icon: '/assets/items/swift-belt.png', minLevel: 15 },
  rejuvenationBead: { title: 'Ngọc Lục Bảo', cost: 500, slot: 'rejuvenationBead', attack: 0, defense: 0, baseHealthRegenBonus: 1, shopRegion: 'ionia_village', merchant: 'merchant_shen', icon: '/assets/items/rejuvenation-bead.png', minLevel: 10 },
  kindlegem: { title: 'Hoả Ngọc', cost: 1300, slot: 'kindlegem', attack: 0, defense: 0, maxHp: 200, skillHaste: 10, shopRegion: 'ionia_village', merchant: 'merchant_shen', icon: '/assets/items/kindlegem.png', minLevel: 15 },
  rubyCrystal: { title: 'Hồng Ngọc', cost: 500, slot: 'rubyCrystal', attack: 0, defense: 0, maxHp: 150, shopRegion: 'ionia_village', merchant: 'merchant_shen', icon: '/assets/items/ruby-crystal.png', minLevel: 10 },
  thornmail: { title: 'Giáp Gai', cost: 5000, slot: 'thornmail', attack: 0, defense: 0, armor: 85, maxHp: 200, shopRegion: 'ionia_village', merchant: 'merchant_shen', icon: '/assets/items/thornmail.png', minLevel: 20 },
  brambleVest: { title: 'Áo Choàng Gai', cost: 1600, slot: 'brambleVest', attack: 0, defense: 0, armor: 30, shopRegion: 'ionia_village', merchant: 'merchant_shen', icon: '/assets/items/bramble-vest.png', minLevel: 15 },
  chainVest: { title: 'Giáp Lưới', cost: 1400, slot: 'chainVest', attack: 0, defense: 0, armor: 40, shopRegion: 'ionia_village', merchant: 'merchant_shen', icon: '/assets/items/chain-vest.png', minLevel: 15 },
  silverCloak: { title: 'Áo Choàng Bạc', cost: 1400, slot: 'silverCloak', attack: 0, defense: 0, magicResist: 40, shopRegion: 'ionia_village', merchant: 'merchant_shen', icon: '/assets/items/silver-cloak.png', minLevel: 15 },
  mejai: { skillHaste: 10, title: 'Sách Chiêu Hồn Mejai', cost: 6000, slot: 'mejai', attack: 0, defense: 0, magicPower: 100, maxHp: 200, shopRegion: 'ionia_village', merchant: 'merchant_arelia', icon: '/assets/items/mejai.png', minLevel: 20 },
  guinsoo: { title: 'Cuồng Đao Guinsoo', cost: 4500, slot: 'guinsoo', attack: 30, defense: 0, magicPower: 30, attackSpeed: .25, shopRegion: 'ionia_village', merchant: 'merchant_irelia', icon: '/assets/items/guinsoo-rageblade.png', minLevel: 20 },
  witsEnd: { title: 'Đao Tím', cost: 5000, slot: 'witsEnd', attack: 0, defense: 0, magicResist: 45, attackSpeed: .50, tenacity: .20, shopRegion: 'ionia_village', merchant: 'merchant_irelia', icon: '/assets/items/wits-end.png', minLevel: 20 },
  krakenSlayer: { title: 'Móc Diệt Thủy Quái', cost: 5000, slot: 'krakenSlayer', attack: 45, defense: 0, attackSpeed: .40, moveSpeedPercent: .04, shopRegion: 'ionia_village', merchant: 'merchant_irelia', icon: '/assets/items/kraken-slayer.png', minLevel: 20 },
  nashorsTooth: { title: 'Nanh Nashor', cost: 5000, slot: 'nashorsTooth', attack: 0, defense: 0, magicPower: 80, attackSpeed: .50, skillHaste: 15, shopRegion: 'ionia_village', merchant: 'merchant_arelia', icon: '/assets/items/nashors-tooth.png', minLevel: 20 },
  twilightBow: { title: 'Cung Chạng Vạng', cost: 4000, slot: 'twilightBow', attack: 30, defense: 0, attackSpeed: .35, shopRegion: 'ionia_village', merchant: 'merchant_irelia', icon: '/assets/items/twilight-bow.png', minLevel: 20 },
  shieldbow: { title: 'Nỏ Tử Thủ', cost: 4500, slot: 'shieldbow', attack: 55, defense: 0, critChance: .25, shopRegion: 'ionia_village', merchant: 'merchant_irelia', icon: '/assets/items/shieldbow.png', minLevel: 20 },
  sterak: { title: 'Móng Vuốt Sterak', cost: 5000, slot: 'shieldbow', attack: 0, defense: 0, maxHp: 450, tenacity: .20, shopRegion: 'ionia_village', merchant: 'merchant_irelia', icon: '/assets/items/steraks-gage.png', minLevel: 20 },
  deathDance: { title: 'Vũ Điệu Tử Thần', cost: 6000, slot: 'deathDance', attack: 60, defense: 0, armor: 50, skillHaste: 15, shopRegion: 'ionia_village', merchant: 'merchant_irelia', icon: '/assets/items/deaths-dance.png', minLevel: 20 },
  steelSigil: { title: 'Ấn Thép', cost: 2000, slot: 'steelSigil', attack: 15, defense: 0, armor: 30, shopRegion: 'ionia_village', merchant: 'merchant_shen', icon: '/assets/items/steel-sigil.png', minLevel: 15 },
  mercurial: { title: 'Đao Thủy Ngân', cost: 5500, slot: 'mercurial', attack: 70, defense: 0, magicResist: 35, lifesteal: .10, shopRegion: 'ionia_village', merchant: 'merchant_irelia', icon: '/assets/items/mercurial-scimitar.png', minLevel: 20 },
  ruinedKing: { title: 'Gươm Suy Vong', cost: 5000, slot: 'ruinedKing', attack: 40, defense: 0, attackSpeed: .25, lifesteal: .10, shopRegion: 'rest_isles', merchant: 'merchant_irelia', icon: '/assets/items/blade-of-the-ruined-king.png', minLevel: 20 },
  shojin: { title: 'Ngọn Giáo Shojin', cost: 4500, slot: 'shojin', attack: 45, defense: 0, maxHp: 400, shopRegion: 'ionia_village', merchant: 'merchant_irelia', icon: '/assets/items/shojin.png', minLevel: 20 },
  tunneler: { title: 'Mũi Khoan', cost: 1500, slot: 'tunneler', attack: 15, defense: 0, maxHp: 200, shopRegion: 'ionia_village', merchant: 'merchant_irelia', icon: '/assets/items/tunneler.png', minLevel: 15 },
  noonquiver: { title: 'Bó Tên Ánh Sáng', cost: 1800, slot: 'noonquiver', attack: 15, defense: 0, critChance: .20, shopRegion: 'ionia_village', merchant: 'merchant_irelia', icon: '/assets/items/noonquiver.png', minLevel: 15 },
  collector: { title: 'Súng Hải Tặc', cost: 5000, slot: 'collector', attack: 60, defense: 0, lethality: 10, critChance: .25, monsterGold: 8, bossGold: 24, shopRegion: 'ionia_village', merchant: 'merchant_irelia', icon: '/assets/items/collector.png', minLevel: 20 },
  statikkShiv: { title: 'Dao Điện Statikk', cost: 5000, slot: 'statikkShiv', attack: 45, defense: 0, magicPower: 45, attackSpeed: .30, moveSpeedPercent: .04, shopRegion: 'ionia_village', merchant: 'merchant_irelia', icon: '/assets/items/statikk-shiv.png', minLevel: 20 },
  scoutSlingshot: { title: 'Ná Cao Su Trinh Sát', cost: 1500, slot: 'scoutSlingshot', attack: 0, defense: 0, attackSpeed: .20, shopRegion: 'ionia_village', merchant: 'merchant_irelia', icon: '/assets/items/scout-slingshot.png', minLevel: 15 },
  recurveBow: { title: 'Cung Gỗ', cost: 1250, slot: 'recurveBow', attack: 0, defense: 0, attackSpeed: 0.15, shopRegion: 'ionia_village', merchant: 'merchant_irelia', icon: '/assets/items/recurve-bow.png', minLevel: 15, onHitPhysical: 15 },
  agileAxe: { title: 'Rìu Nhanh Nhẹn', cost: 2000, slot: 'agileAxe', attack: 20, defense: 0, attackSpeed: .20, shopRegion: 'ionia_village', merchant: 'merchant_irelia', icon: '/assets/items/agile-axe.png', minLevel: 15 },
  serpentsFang: { title: 'Kiếm Ác Xà', cost: 4000, slot: 'serpentsFang', attack: 55, defense: 0, lethality: 15, shopRegion: 'ionia_village', merchant: 'merchant_irelia', icon: '/assets/items/serpents-fang.png', minLevel: 20 },
  caulfieldsWarhammer: { title: 'Búa Chiến Caulfield', cost: 2000, slot: 'caulfieldsWarhammer', attack: 20, defense: 0, skillHaste: 10, shopRegion: 'ionia_village', merchant: 'merchant_irelia', icon: '/assets/items/caulfields-warhammer.png', minLevel: 15 },
  serratedDirk: { title: 'Dao Hung Tàn', cost: 1500, slot: 'serratedDirk', attack: 20, defense: 0, lethality: 10, shopRegion: 'ionia_village', merchant: 'merchant_irelia', icon: '/assets/items/serrated-dirk.png', minLevel: 15 },
  bloodthirster: { title: 'Huyết Kiếm', cost: 5000, slot: 'bloodthirster', attack: 80, defense: 0, lifesteal: .15, shopRegion: 'ionia_village', merchant: 'merchant_irelia', icon: '/assets/items/bloodthirster.png', minLevel: 20 },
  vampiricScepter: { title: 'Huyết Trượng', cost: 1200, slot: 'vampiricScepter', attack: 15, defense: 0, lifesteal: .07, shopRegion: 'ionia_village', merchant: 'merchant_irelia', icon: '/assets/items/vampiric-scepter.png', minLevel: 15 },
  infinityEdge: { title: 'Vô Cực Kiếm', cost: 5000, slot: 'infinityEdge', attack: 75, defense: 0, critChance: .25, critBonusAD: .30, shopRegion: 'ionia_village', merchant: 'merchant_irelia', icon: '/assets/items/infinity-edge.png', minLevel: 20 },
  bfSword: { title: 'Kiếm B.F.', cost: 1600, slot: 'bfSword', attack: 40, defense: 0, shopRegion: 'ionia_village', merchant: 'merchant_irelia', icon: '/assets/items/bf-sword.png', minLevel: 15 },
  pickaxe: { title: 'Cuốc Chim', cost: 1000, slot: 'pickaxe', attack: 25, defense: 0, shopRegion: 'ionia_village', merchant: 'merchant_irelia', icon: '/assets/items/pickaxe.png', minLevel: 15 },
  blackCleaver: { title: 'Rìu Đen', cost: 5000, slot: 'blackCleaver', attack: 50, defense: 0, maxHp: 450, skillHaste: 15, shopRegion: 'ionia_village', merchant: 'merchant_irelia', icon: '/assets/items/black-cleaver.png', minLevel: 20 },
  phage: { title: 'Búa Gỗ', cost: 1600, slot: 'phage', attack: 20, defense: 0, maxHp: 200, shopRegion: 'ionia_village', merchant: 'merchant_irelia', icon: '/assets/items/phage.png', minLevel: 15 },
  tailFeather: { title: 'Lông Đuôi', cost: 1000, slot: 'tailFeather', attack: 15, defense: 0, moveSpeedPercent: .04, shopRegion: 'ionia_village', merchant: 'merchant_irelia', icon: '/assets/items/tail-feather.png', minLevel: 15 },
  songSwords: { title: 'Song Kiếm', cost: 1800, slot: 'songSwords', attack: 0, defense: 0, attackSpeed: .15, critChance: .15, moveSpeedPercent: .04, shopRegion: 'ionia_village', merchant: 'merchant_irelia', icon: '/assets/items/song-swords.png', minLevel: 15 },
  critCloak: { title: 'Áo Choàng Tím', cost: 800, slot: 'critCloak', attack: 0, defense: 0, critChance: .15, shopRegion: 'ionia_village', merchant: 'merchant_irelia', icon: '/assets/items/crit-cloak.png', minLevel: 10 },
  dagger: { title: 'Dao Găm', cost: 500, slot: 'dagger', attack: 0, defense: 0, attackSpeed: 0.10, shopRegion: 'ionia_village', merchant: 'merchant_irelia', icon: '/assets/items/dagger.png', minLevel: 10 },
  longSword: { title: 'Kiếm Dài', cost: 600, slot: 'longSword', attack: 15, defense: 0, shopRegion: 'ionia_village', merchant: 'merchant_irelia', icon: '/assets/items/long-sword.png', minLevel: 10 },
  eclipseReworked: { title: 'Nguyệt Đao', cost: 5000, slot: 'eclipseReworked', attack: 60, defense: 0, skillHaste: 15, shopRegion: 'ionia_village', merchant: 'merchant_irelia', icon: '/assets/items/eclipse-reworked.png', minLevel: 20 },
  eclipse: { title: 'Nguyệt Đao (cũ)', cost: 5400, slot: 'eclipse', attack: 80, defense: 0, maxHp: 250, skillHaste: 15, shopRegion: 'ionia_village', merchant: 'merchant_irelia', icon: '/assets/items/eclipse.png', minLevel: 20 },
  guardianSword: { title: 'Kiếm Vệ Quân', cost: 1500, slot: 'guardianSword', attack: 35, defense: 0, maxHp: 100, skillHaste: 10, shopRegion: 'ionia_village', merchant: 'merchant_irelia', icon: '/assets/items/guardian-sword.png', minLevel: 15 },
  knightsVow: { title: 'Lời Thề Hiệp Sĩ', cost: 5000, slot: 'knightsVow', attack: 0, defense: 0, armor: 40, maxHp: 200, skillHaste: 10, baseHealthRegenBonus: 1, shopRegion: 'ionia_village', merchant: 'merchant_shen', icon: '/assets/items/knights-vow.png', minLevel: 20 },
  doranHelmet: { title: 'Mũ Doran', cost: 650, slot: 'advanced', attack: 0, defense: 10, maxHp: 100, shopRegion: 'ionia_village', merchant: 'merchant_shen', icon: '/assets/items/doran-helmet.png', minLevel: 10 },
} as const satisfies Record<string,{shopRegion:GearShopRegion;[key:string]:unknown}>;
export type IoniaGear = keyof typeof IONIA_GEAR;
export const UPGRADED_BOOTS = ['bootsGlutton','bootsInsight','bootsAgility','bootsImmortal','bootsSilver'] as const;
export type UpgradedBoots=typeof UPGRADED_BOOTS[number];
export function isUpgradedBoots(id:IoniaGear):id is UpgradedBoots{return (UPGRADED_BOOTS as readonly string[]).includes(id);}
export const BOOTS_UPGRADE_COST=1000;
export function ownsBasicBoots(s:Pick<PlayerSaveData,'ioniaGear'|'ioniaGearStored'>):boolean{return !!(s.ioniaGear?.boots||s.ioniaGearStored?.boots);}
export function gearPurchasePrice(id:IoniaGear,s:Pick<PlayerSaveData,'ioniaGear'|'ioniaGearStored'>):number{return getGearCraftPlan(id,s)?.gold??(isUpgradedBoots(id)&&ownsBasicBoots(s)?BOOTS_UPGRADE_COST:IONIA_GEAR[id].cost);}
export const IONIA_GEAR_IDS = Object.keys(IONIA_GEAR) as IoniaGear[];
/** Retain inactive item IDs and assets for old saves and future reactivation. */
export const isIoniaGearActive=(id:IoniaGear):boolean=>id!=='eclipse';
export type IoniaGearSlot = typeof IONIA_GEAR[IoniaGear]['slot'];
export const IONIA_GEAR_SLOT_LABELS:Record<IoniaGearSlot,string>={arcane:'Arcane',hextech:'Hextech',starter:'Starter',boots:'Giày',advanced:'T2',oldBook:'Ô thường',aetherWisp:'Ô thường',blastingWand:'Ô thường',glowingDust:'Ô thường',demonBook:'Ô thường',silkArmor:'Ô thường',clothRobe:'Ô thường',chainVest:'Ô thường',brambleVest:'Áo Choàng Gai',rubyCrystal:'Ô thường',kindlegem:'Ô thường',rejuvenationBead:'Ô thường',swiftBelt:'Ô thường',deadMansPlate:'Giáp Liệt Sĩ',giantsBelt:'Ô thường',jaksho:'Vỏ Bọc Thích Nghi',unendingDespair:'Áo Choàng Diệt Vong',bamisCinder:'Tàn Tích Bami',sunfireAegis:'Khiên Thái Dương',thornmail:'Giáp Gai',silverCloak:'Ô thường',mejai:'Mejai',knightsVow:'Lời Thề Hiệp Sĩ',guardianSword:'Kiếm Vệ Quân',longSword:'Ô thường',dagger:'Ô thường',critCloak:'Ô thường',songSwords:'Ô thường',tailFeather:'Ô thường',phage:'Búa Gỗ',blackCleaver:'Rìu Đen',pickaxe:'Ô thường',bfSword:'Ô thường',infinityEdge:'Vô Cực Kiếm',vampiricScepter:'Ô thường',bloodthirster:'Huyết Kiếm',serratedDirk:'Dao Hung Tàn',serpentsFang:'Kiếm Ác Xà',caulfieldsWarhammer:'Ô thường',agileAxe:'Ô thường',recurveBow:'Cung Gỗ',scoutSlingshot:'Ná Cao Su Trinh Sát',statikkShiv:'Dao Điện Statikk',collector:'Súng Hải Tặc',noonquiver:'Ô thường',tunneler:'Ô thường',shojin:'Ngọn Giáo Shojin',ruinedKing:'Gươm Suy Vong',mercurial:'Đao Thủy Ngân',steelSigil:'Ô thường',deathDance:'Vũ Điệu Tử Thần',shieldbow:'Cứu Nguy',twilightBow:'Cung Chạng Vạng',nashorsTooth:'Nanh Nashor',krakenSlayer:'Móc Diệt Thủy Quái',witsEnd:'Đao Tím',guinsoo:'Cuồng Đao Guinsoo',eclipse:'Nguyệt Đao (cũ)',eclipseReworked:'Nguyệt Đao'};
export const QUICK_ITEM_CAPACITY=6;
export const IONIA_EQUIPMENT_CAPACITY=QUICK_ITEM_CAPACITY+1;
export type QuickItemId=IoniaGear|'hp'|'mp';
export type QuickItemSlots=(QuickItemId|null)[];
export const IONIA_GEAR_SLOTS=[...new Set(IONIA_GEAR_IDS.map(id=>IONIA_GEAR[id].slot))];
type GearLoadout=Pick<PlayerSaveData,'ioniaGear'|'ioniaGearStored'|'darkSealStacks'|'mejaiStacks'|'quickSlots'>;
export type StackableGear='giantsBelt'|'swiftBelt'|'rejuvenationBead'|'kindlegem'|'rubyCrystal'|'pickaxe'|'bfSword'|'vampiricScepter'|'caulfieldsWarhammer'|'noonquiver'|'tunneler'|'steelSigil'|'tailFeather'|'glowingDust'|'blastingWand'|'agileAxe'|'songSwords'|'critCloak'|'dagger'|'longSword'|'oldBook'|'aetherWisp'|'demonBook'|'silkArmor'|'clothRobe'|'chainVest'|'silverCloak';
export const DEMON_BOOK_RECIPE=1;
export const MEJAI_UPGRADE_COST=3950;
export const MEJAI_MAX_STACKS=25;
export function sanitizeMejaiStacks(value:unknown):number{return typeof value==='number'&&Number.isFinite(value)?Math.max(0,Math.min(MEJAI_MAX_STACKS,Math.floor(value))):0;}
export const MEJAI_MAX_LEVEL_GAP = 5;
export function grantMejaiKill(s:GearLoadout & Pick<PlayerSaveData,'level'>,enemyLevel:number):number{if(!isIoniaGearEquipped(s.ioniaGear,'mejai')||!Number.isFinite(enemyLevel)||s.level-enemyLevel>MEJAI_MAX_LEVEL_GAP)return 0;const before=sanitizeMejaiStacks(s.mejaiStacks);s.mejaiStacks=Math.min(MEJAI_MAX_STACKS,before+1);return (s.mejaiStacks-before)*3;}
export function halveMejaiStacks(s:GearLoadout):boolean{const before=sanitizeMejaiStacks(s.mejaiStacks);if(!before)return false;s.mejaiStacks=Math.floor(before/2);return true;}
export function isStackableGear(id:IoniaGear):id is StackableGear{return id==='giantsBelt'||id==='swiftBelt'||id==='rejuvenationBead'||id==='kindlegem'||id==='rubyCrystal'||id==='pickaxe'||id==='bfSword'||id==='vampiricScepter'||id==='caulfieldsWarhammer'||id==='noonquiver'||id==='tunneler'||id==='steelSigil'||id==='tailFeather'||id==='glowingDust'||id==='blastingWand'||id==='agileAxe'||id==='songSwords'||id==='critCloak'||id==='dagger'||id==='longSword'||id==='oldBook'||id==='aetherWisp'||id==='demonBook'||id==='silkArmor'||id==='clothRobe'||id==='chainVest'||id==='silverCloak';}
export function gearCount(owned:GearLoadout['ioniaGear'],id:IoniaGear):number{
  const raw=owned?.[id];
  if(raw===true)return 1;
  return isStackableGear(id)&&typeof raw==='number'&&Number.isSafeInteger(raw)&&raw>0?Math.min(raw,Number.MAX_SAFE_INTEGER-6):0;
}
export function ownedGearCount(s:GearLoadout,id:IoniaGear):number{
  return isStackableGear(id)?gearCount(s.ioniaGear,id)+gearCount(s.ioniaGearStored,id):Number(gearCount(s.ioniaGear,id)>0||gearCount(s.ioniaGearStored,id)>0);
}
/** Same recipe data drives the store quote, atomic consumption, and tooltip. */
export type GearRecipe={materials:readonly {id:StackableGear|'darkSeal'|'doranHelmet'|'guardianSword'|'recurveBow'|'brambleVest'|'bamisCinder'|'phage'|'serratedDirk'|'scoutSlingshot'|'scythe';count:number}[];gold:number};
export const GEAR_RECIPES:Partial<Record<IoniaGear,GearRecipe>>={
  aetherWisp:{materials:[{id:'oldBook',count:1}],gold:600},
  demonBook:{materials:[{id:'oldBook',count:DEMON_BOOK_RECIPE},{id:'glowingDust',count:1}],gold:400},
  mejai:{materials:[{id:'demonBook',count:1},{id:'darkSeal',count:1}],gold:MEJAI_UPGRADE_COST},
  giantsBelt:{materials:[{id:'rubyCrystal',count:2}],gold:300},
  jaksho:{materials:[{id:'giantsBelt',count:1},{id:'chainVest',count:1},{id:'silverCloak',count:1}],gold:900},
  unendingDespair:{materials:[{id:'chainVest',count:1},{id:'kindlegem',count:1},{id:'rubyCrystal',count:1}],gold:1800},
  bamisCinder:{materials:[{id:'rubyCrystal',count:1},{id:'glowingDust',count:1}],gold:400},
  sunfireAegis:{materials:[{id:'bamisCinder',count:1},{id:'chainVest',count:1},{id:'rubyCrystal',count:1}],gold:1800},
  deadMansPlate:{materials:[{id:'swiftBelt',count:1},{id:'rubyCrystal',count:1},{id:'chainVest',count:1}],gold:1600},
  swiftBelt:{materials:[{id:'rubyCrystal',count:1}],gold:500},
  kindlegem:{materials:[{id:'rubyCrystal',count:1},{id:'glowingDust',count:1}],gold:400},
  thornmail:{materials:[{id:'brambleVest',count:1},{id:'chainVest',count:1},{id:'rubyCrystal',count:1}],gold:1500},
  brambleVest:{materials:[{id:'silkArmor',count:2}],gold:400},
  chainVest:{materials:[{id:'silkArmor',count:1}],gold:800},
  silverCloak:{materials:[{id:'clothRobe',count:1}],gold:800},
  agileAxe:{materials:[{id:'longSword',count:2},{id:'dagger',count:1}],gold:300},
  serpentsFang:{materials:[{id:'serratedDirk',count:1},{id:'pickaxe',count:1}],gold:1500},
  caulfieldsWarhammer:{materials:[{id:'longSword',count:2},{id:'glowingDust',count:1}],gold:400},
  serratedDirk:{materials:[{id:'longSword',count:2}],gold:300},
  bloodthirster:{materials:[{id:'bfSword',count:1},{id:'pickaxe',count:1},{id:'vampiricScepter',count:1}],gold:1200},
  vampiricScepter:{materials:[{id:'longSword',count:1}],gold:600},
  infinityEdge:{materials:[{id:'bfSword',count:1},{id:'pickaxe',count:1},{id:'critCloak',count:1}],gold:1600},
  blackCleaver:{materials:[{id:'phage',count:1},{id:'kindlegem',count:1},{id:'pickaxe',count:1}],gold:1100},
  phage:{materials:[{id:'rubyCrystal',count:1},{id:'longSword',count:1}],gold:500},
  tailFeather:{materials:[{id:'longSword',count:1}],gold:400},
  songSwords:{materials:[{id:'dagger',count:1},{id:'critCloak',count:1}],gold:500},
  guinsoo:{materials:[{id:'oldBook',count:1},{id:'pickaxe',count:1},{id:'recurveBow',count:1}],gold:1650},
  witsEnd:{materials:[{id:'recurveBow',count:2},{id:'silverCloak',count:1}],gold:1100},
  krakenSlayer:{materials:[{id:'tailFeather',count:1},{id:'agileAxe',count:1},{id:'recurveBow',count:1}],gold:750},
  nashorsTooth:{materials:[{id:'recurveBow',count:1},{id:'blastingWand',count:1},{id:'demonBook',count:1}],gold:950},
  twilightBow:{materials:[{id:'agileAxe',count:1},{id:'recurveBow',count:1}],gold:750},
  shieldbow:{materials:[{id:'pickaxe',count:1},{id:'noonquiver',count:1}],gold:1700},
  sterak:{materials:[{id:'pickaxe',count:1},{id:'tunneler',count:1},{id:'rubyCrystal',count:1}],gold:2000},
  deathDance:{materials:[{id:'steelSigil',count:1},{id:'pickaxe',count:1},{id:'caulfieldsWarhammer',count:1}],gold:1000},
  steelSigil:{materials:[{id:'silkArmor',count:2},{id:'longSword',count:1}],gold:200},
  mercurial:{materials:[{id:'pickaxe',count:1},{id:'vampiricScepter',count:1},{id:'bfSword',count:1}],gold:1700},
  ruinedKing:{materials:[{id:'vampiricScepter',count:1},{id:'pickaxe',count:1},{id:'recurveBow',count:1}],gold:1550},
  shojin:{materials:[{id:'pickaxe',count:1},{id:'tunneler',count:1},{id:'rubyCrystal',count:1}],gold:1500},
  tunneler:{materials:[{id:'longSword',count:1},{id:'rubyCrystal',count:1}],gold:400},
  noonquiver:{materials:[{id:'longSword',count:1},{id:'critCloak',count:1}],gold:400},
  collector:{materials:[{id:'pickaxe',count:1},{id:'serratedDirk',count:1},{id:'critCloak',count:1},{id:'scythe',count:1}],gold:1050},
  statikkShiv:{materials:[{id:'scoutSlingshot',count:1},{id:'aetherWisp',count:1},{id:'pickaxe',count:1}],gold:1300},
  scoutSlingshot:{materials:[{id:'dagger',count:2}],gold:500},
  recurveBow:{materials:[{id:'dagger',count:1}],gold:750},
  eclipseReworked:{materials:[{id:'caulfieldsWarhammer',count:1},{id:'pickaxe',count:1},{id:'longSword',count:1}],gold:1400},
  eclipse:{materials:[{id:'guardianSword',count:1},{id:'longSword',count:4}],gold:1500},
  knightsVow:{materials:[{id:'kindlegem',count:1},{id:'chainVest',count:1},{id:'rejuvenationBead',count:1}],gold:1800},
};
export function getGearCraftPlan(id:IoniaGear,s:GearLoadout):{consume:Partial<Record<StackableGear|'darkSeal'|'doranHelmet'|'guardianSword'|'recurveBow'|'brambleVest'|'bamisCinder'|'phage'|'serratedDirk'|'scoutSlingshot'|'scythe',number>>;gold:number}|undefined{
  if(!GEAR_RECIPES[id])return;
  const consume:Partial<Record<StackableGear|'darkSeal'|'doranHelmet'|'guardianSword'|'recurveBow'|'brambleVest'|'bamisCinder'|'phage'|'serratedDirk'|'scoutSlingshot'|'scythe',number>>={};
  let gold=0;
  const plan=(target:IoniaGear,count:number)=>{
    const recipe=GEAR_RECIPES[target];
    if(!recipe){gold+=IONIA_GEAR[target].cost*count;return;}
    gold+=recipe.gold*count;
    for(const material of recipe.materials){
      const required=material.count*count,available=Math.max(0,ownedGearCount(s,material.id)-(consume[material.id]??0)),used=Math.min(required,available);
      if(used)consume[material.id]=(consume[material.id]??0)+used;
      if(required>used)plan(material.id,required-used);
    }
  };
  plan(id,1);return {consume,gold};
}
export function setStackableCount(s:GearLoadout,id:StackableGear,where:'ioniaGear'|'ioniaGearStored',count:number):void{
  s[where]={...s[where],[id]:Math.max(0,Math.min(Number.MAX_SAFE_INTEGER-6,count))};
}
export function equippedGearInSlot(owned:GearLoadout['ioniaGear'],slot:IoniaGearSlot):IoniaGear|undefined {
  return IONIA_GEAR_IDS.find(id=>isIoniaGearActive(id)&&IONIA_GEAR[id].slot===slot&&gearCount(owned,id)>0);
}
export function equippedGearIds(owned:GearLoadout['ioniaGear']):IoniaGear[]{
  return IONIA_GEAR_SLOTS.flatMap(slot=>{
    const id=equippedGearInSlot(owned,slot);
    return id?Array.from({length:isStackableGear(id)?Math.min(QUICK_ITEM_CAPACITY,gearCount(owned,id)):1},()=>id):[];
  });
}
export function equippedGearCount(owned:GearLoadout['ioniaGear']):number {return equippedGearIds(owned).length;}
export function canEquipIoniaGear(owned:GearLoadout['ioniaGear'],id:IoniaGear,quickSlots?:QuickItemSlots):boolean{
  if(!isIoniaGearActive(id))return false;
  const slot=IONIA_GEAR[id].slot;
  if(slot==='boots'||(!isStackableGear(id)&&equippedGearInSlot(owned,slot)))return true;
  return getQuickItemSlots({ioniaGear:owned,quickSlots}).some(id=>id===null);
}
/** Preserve numbered locations; equipment counts remain authoritative. Old
 * saves get gear slots but no automatic potion binding. */
export function getQuickItemSlots(s:Pick<GearLoadout,'ioniaGear'|'quickSlots'>):QuickItemSlots{
 const gear=equippedGearIds(s.ioniaGear).filter(id=>IONIA_GEAR[id].slot!=='boots').slice(0,QUICK_ITEM_CAPACITY);
 const slots:QuickItemSlots=Array(QUICK_ITEM_CAPACITY).fill(null);
 const raw=Array.isArray(s.quickSlots)?s.quickSlots:[];
 let potionCapacity=QUICK_ITEM_CAPACITY-gear.length;
 for(let i=0;i<QUICK_ITEM_CAPACITY;i++){
  const id=raw[i];
  if(id==='hp'||id==='mp'){if(potionCapacity>0&&!slots.includes(id)){slots[i]=id;potionCapacity--;}}
  else if(id){const index=gear.indexOf(id);if(index>=0){slots[i]=id;gear.splice(index,1);}}
 }
 for(const id of gear){const index=slots.indexOf(null);if(index>=0)slots[index]=id;}
 return slots;
}
export function bindQuickPotion(s:Pick<GearLoadout,'ioniaGear'|'quickSlots'>,id:'hp'|'mp',equip:boolean,index?:number):boolean{
 const slots=getQuickItemSlots(s),old=slots.indexOf(id);
 if(!equip){if(old<0)return false;slots[old]=null;s.quickSlots=slots;return true;}
 if(old>=0){if(index===undefined||index===old)return true;if(!Number.isInteger(index)||index<0||index>=QUICK_ITEM_CAPACITY||slots[index]!==null)return false;slots[old]=null;}
 const free=index??slots.indexOf(null);
 if(!Number.isInteger(free)||free<0||free>=QUICK_ITEM_CAPACITY||slots[free]!==null)return false;
 slots[free]=id;s.quickSlots=slots;return true;
}
export function equipmentDisplaySlots(owned:GearLoadout['ioniaGear']):(IoniaGearSlot|undefined)[]{
  const active=equippedGearIds(owned).filter(id=>IONIA_GEAR[id].slot!=='boots').map(id=>IONIA_GEAR[id].slot);
  return [...Array.from({length:IONIA_EQUIPMENT_CAPACITY-1},(_,i)=>active[i]),'boots'];
}
export function isIoniaGearEquipped(owned:GearLoadout['ioniaGear'],id:IoniaGear):boolean {
  return equippedGearInSlot(owned,IONIA_GEAR[id].slot)===id;
}
/** Old unique gear stays boolean; legacy book flags migrate to one copy. */
export function normalizeIoniaGearLoadout(s:GearLoadout):void {
  if(!s.ioniaGear?.darkSeal&&!s.ioniaGearStored?.darkSeal)delete s.darkSealStacks;
  else s.darkSealStacks=sanitizeDarkSealStacks(s.darkSealStacks);
  if(!ownedGearCount(s,'mejai'))delete s.mejaiStacks;else s.mejaiStacks=sanitizeMejaiStacks(s.mejaiStacks);
  if(!s.ioniaGear&&!s.ioniaGearStored){s.quickSlots=getQuickItemSlots(s);return;}
  const equipped={...s.ioniaGear},stored={...s.ioniaGearStored};
  const used=new Set<IoniaGearSlot>();let general=0;
  for(const id of IONIA_GEAR_IDS.filter(id=>!isStackableGear(id))){
    const slot=IONIA_GEAR[id].slot;
    if(equipped[id]!==undefined)equipped[id]=equipped[id]===true;if(stored[id]!==undefined)stored[id]=stored[id]===true;
    if(!equipped[id])continue;
    if(!isIoniaGearActive(id)||used.has(slot)||(slot!=='boots'&&general>=QUICK_ITEM_CAPACITY)){equipped[id]=false;stored[id]=true;}
    else{used.add(slot);stored[id]=false;if(slot!=='boots')general++;}
  }
  for(const id of ['oldBook','aetherWisp','blastingWand','glowingDust','demonBook','silkArmor','clothRobe','chainVest','silverCloak','longSword','dagger','critCloak','songSwords','agileAxe','tailFeather','pickaxe','bfSword','vampiricScepter','caulfieldsWarhammer','noonquiver','tunneler','steelSigil','rubyCrystal','kindlegem','rejuvenationBead','swiftBelt','giantsBelt'] as const){
    if(equipped[id]===undefined&&stored[id]===undefined)continue;
    const count=gearCount(equipped,id),bag=gearCount(stored,id),keep=Math.min(count,Math.max(0,QUICK_ITEM_CAPACITY-general));
    equipped[id]=keep;stored[id]=Math.min(Number.MAX_SAFE_INTEGER-6,bag+count-keep);general+=keep;
  }
  s.ioniaGear=equipped;s.ioniaGearStored=stored;s.quickSlots=getQuickItemSlots(s);
}
/** Remove copies from the bag first, consuming equipped copies only if needed. */
export function removeStackableCopies(s:GearLoadout,id:StackableGear,count:number):boolean{
  if(!Number.isSafeInteger(count)||count<1||ownedGearCount(s,id)<count)return false;
  const fromBag=Math.min(count,gearCount(s.ioniaGearStored,id));
  setStackableCount(s,id,'ioniaGearStored',gearCount(s.ioniaGearStored,id)-fromBag);
  setStackableCount(s,id,'ioniaGear',gearCount(s.ioniaGear,id)-(count-fromBag));
  return true;
}
export function addStackableCopy(s:GearLoadout,id:StackableGear,autoEquip:boolean):boolean{
  if(ownedGearCount(s,id)>=Number.MAX_SAFE_INTEGER-6)return false;
  const where=autoEquip&&canEquipIoniaGear(s.ioniaGear,id,s.quickSlots)?'ioniaGear':'ioniaGearStored';
  setStackableCount(s,id,where,gearCount(s[where],id)+1);
  return true;
}
/** Purchase/explicit equip replaces the same slot only; books occupy independent slots. */
export function equipIoniaGear(s:GearLoadout,id:IoniaGear,index?:number):IoniaGear|undefined {
  normalizeIoniaGearLoadout(s);
  if(!canEquipIoniaGear(s.ioniaGear,id,s.quickSlots))return undefined;
  const slots=getQuickItemSlots(s);
  if(isStackableGear(id)){
    if(!gearCount(s.ioniaGearStored,id))return undefined;
    setStackableCount(s,id,'ioniaGearStored',gearCount(s.ioniaGearStored,id)-1);
    setStackableCount(s,id,'ioniaGear',gearCount(s.ioniaGear,id)+1);
    slots[index??slots.indexOf(null)]=id;s.quickSlots=getQuickItemSlots({...s,quickSlots:slots});
    return undefined;
  }
  const slot=IONIA_GEAR[id].slot,previous=equippedGearInSlot(s.ioniaGear,slot);
  if(previous&&previous!==id){
    s.ioniaGear={...s.ioniaGear,[previous]:false};
    s.ioniaGearStored={...s.ioniaGearStored,[previous]:true};
  }
  s.ioniaGear={...s.ioniaGear,[id]:true};
  s.ioniaGearStored={...s.ioniaGearStored,[id]:false};
  if(slot!=='boots'){const prevIndex=previous?slots.indexOf(previous):-1;if(prevIndex>=0)slots[prevIndex]=null;const dest=index??(prevIndex>=0?prevIndex:slots.indexOf(null));if(dest>=0&&dest<QUICK_ITEM_CAPACITY)slots[dest]=id;}
  s.quickSlots=getQuickItemSlots({...s,quickSlots:slots});
  return previous===id?undefined:previous;
}
export const DORAN_BLADE_DESCRIPTION = '+10 Công kích · +2,5% Hút máu toàn phần. Tính cả sát thương vào khiên, bù nhìn và sát thương dư, không tính kết liễu tức thì.';
export const DORAN_RING_RESTORE=3;
export const DORAN_RING_INTERVAL=5;
export const DORAN_RING_DESCRIPTION='+10 Sức mạnh phép thuật. Gây sát thương kích hoạt hồi 3 MP sau 5 giây; không cộng dồn hoặc kéo dài thời gian.';
export const DORAN_SHIELD_DESCRIPTION = '+3 Giáp · +3 Kháng phép. Mỗi 1% máu đã mất giảm 1 sát thương vật lý/phép hoặc 0,5 sát thương chuẩn mỗi đòn. Tối đa 40% sát thương vật lý/phép và 20% sát thương chuẩn sau phòng thủ, trước khiên. Không giảm sát thương kết liễu.';
export const BOOTS_DESCRIPTION='+10 Tốc độ di chuyển. Chỉ trang bị một đôi giày, không tăng tốc lướt hoặc lực nhảy.';
export const SCYTHE_DESCRIPTION=`+15 Công kích. Hạ quái nhận thêm 1–4 vàng; hạ boss 3–12 vàng, theo chênh cấp player và cấp gốc mục tiêu (0–1 cấp: tối đa; 2–3: 75%; 4–5: 50%; từ 6 cấp: 25%). Tối đa một Lưỡi hái được trang bị.`;
export const DARK_SEAL_MAX_STACKS=60;
export const DARK_SEAL_DESCRIPTION='+15 SMPT · +50 HP. Hạ quái +0,5 SMPT, hạ boss +1,5 SMPT (tối đa +30 SMPT). Gỡ giữ stack nhưng không cộng chỉ số; tử vong, bán hoặc thả mất toàn bộ stack.';
export function sanitizeDarkSealStacks(value:unknown):number {
  return typeof value==='number'&&Number.isFinite(value)?Math.max(0,Math.min(DARK_SEAL_MAX_STACKS,Math.floor(value))):0;
}
export function grantDarkSealKill(s:GearLoadout,boss:boolean):number {
  if(!isIoniaGearEquipped(s.ioniaGear,'darkSeal'))return 0;
  const before=sanitizeDarkSealStacks(s.darkSealStacks);
  s.darkSealStacks=Math.min(DARK_SEAL_MAX_STACKS,before+(boss?3:1));
  return (s.darkSealStacks-before)/2;
}
export function loseDarkSealStacks(s:GearLoadout):boolean {
  if(!s.darkSealStacks)return false;
  s.darkSealStacks=0;return true;
}
export const DORAN_HELMET_DESCRIPTION='+10 Giáp · +10 Kháng phép · +100 HP. Mỗi lần nhận sát thương thực sự +0,5 Giáp và Kháng phép (tối đa +15 mỗi loại), hồi nội tại 0,5 giây. Sau 6 giây không nhận sát thương, giảm dần nhanh hơn về 0 trong 2 giây. Sát thương chuẩn kích hoạt nhưng không bị giảm bởi chống chịu. Dùng chung ô T2.';
export function getGearDescription(id:IoniaGear):string {
  switch(id){
    case 'arcaneHand':return 'Thu Thập: hút toàn bộ vàng và vật phẩm rơi từ quái trên map. Kết Liễu: kéo quái thường dưới 10% HP trong 350px và kết liễu, hồi 5s. Bàn Tay Vàng: +20% vàng rơi, +25% tỉ lệ rơi tài nguyên thường (nhân 1,25); không áp dụng thưởng nhiệm vụ độc nhất. Đổi 1 Arcane Orb tại Viktor.';
    case 'arcaneOri':return 'Bảo Vệ: cầu bay quanh chủ nhân; khi nhận sát thương tạo khiên 8% HP tối đa trong 2s, hồi 8s. Bùng Nổ: nhận sát thương HP bằng 30% máu tối đa trong 6s, cầu lao tới địch gần nhất trong 450px, gây 150 +40% SMPT sát thương phép trong 150px và choáng 1,25s. Hồi 16s, cầu biến mất trong lúc hồi. Đổi 1 Arcane Orb tại Viktor.';
    case 'hextechProtobelt':return '+60 SMPT · +10 điểm hồi kỹ năng · +300 HP. Hỏa Tiễn: lướt tối đa 140px trong 0,18s theo hướng mặt nhân vật, gây 75–150 (Lv1–30) +25% SMPT phép trên đường; tới điểm dừng mới bung 7 tên lửa hình quạt tầm 350px; mỗi lần trúng thêm cùng mục tiêu chỉ gây 10% sát thương. Reset đòn thường; hồi 20s chung Hextech. Bấm phím ô nhanh 1–6 tương ứng. Đổi 300 Lõi tại Heimerdinger.';
    case 'hextechAlternator':return '+45 SMPT. Tăng Áp: đòn thường hoặc kỹ năng gây thêm 65 sát thương phép, hồi 20s chung Hextech. Đổi 100 Lõi tại Heimerdinger.';
    case 'hextechRevolver':return '+40 SMPT. Đạn Ma Thuật: đòn thường trúng thêm 50–125 sát thương phép (Lv1–30), hồi 20s chung Hextech. Đổi 100 Lõi tại Heimerdinger.';
    case 'hextechGlp':return '+80 SMPT · +10 điểm hồi kỹ năng · +600 Mana (chỉ tướng dùng Mana). Đạn Băng: sau 0,25s phóng 5 viên băng hình quạt theo hướng mặt trong 0,2s; mỗi mục tiêu trúng một lần 100–200 (Lv1–30) +20% SMPT sát thương phép, làm chậm 65% giảm dần trong 2s. Hồi 20s chung Hextech. Bấm phím ô nhanh 1–6 tương ứng. Đổi 300 Lõi tại Heimerdinger.';
    case 'hextechGunblade':return '+45 Công kích · +90 SMPT · +15% hút máu toàn phần. Kích hoạt: Sốc Điện mục tiêu phía trước gây 175–253 (Lv1–30) +30% AD cộng thêm +30% SMPT sát thương phép; làm chậm 40% trong 2s, tầm 350px, hồi 10s. Bấm phím ô nhanh 1–6 tương ứng để dùng. Đổi 300 Lõi Hextech tại Heimerdinger; một món.';
    case 'doran':return DORAN_SHIELD_DESCRIPTION;
    case 'doranBlade':return DORAN_BLADE_DESCRIPTION;
    case 'doranRing':return DORAN_RING_DESCRIPTION;
    case 'boots':return BOOTS_DESCRIPTION;
    case 'bootsImmortal':return '+25 Tốc độ di chuyển · +3% hút máu toàn phần; hạ địch thêm 2% trong 2,5 giây, chỉ làm mới thời gian. Nâng từ Giày thường: 1.000 vàng; mua thẳng: 1.400 vàng.';
    case 'bootsInsight':return '+25 Tốc độ di chuyển · +5 điểm hồi kỹ năng; giảm 5% lượng vàng rơi khi tử vong. Nâng từ Giày thường: 1.000 vàng; mua thẳng: 1.400 vàng.';
    case 'bootsAgility':return '+25 Tốc độ di chuyển · +22,5% kháng hiệu ứng (giảm thời gian choáng, trói, làm chậm; không giảm hất tung). Nâng từ Giày thường: 1.000 vàng; mua thẳng: 1.400 vàng.';
    case 'bootsGlutton':return '+25 Tốc độ di chuyển · kỹ năng +5% sát thương lên unit thường, +6% lên boss; hạ unit/boss thêm 2%/4% sát thương kỹ năng trong 2,5 giây, không cộng dồn. Nâng từ Giày thường: 1.000 vàng; mua thẳng: 1.400 vàng.';
    case 'bootsSilver':return '+30 Tốc độ di chuyển · +8% độ cao nhảy. Nâng từ Giày thường: 1.000 vàng; mua thẳng: 1.400 vàng.';

    case 'scythe':return SCYTHE_DESCRIPTION;
    case 'darkSeal':return DARK_SEAL_DESCRIPTION;
    case 'blastingWand':return '+45 SMPT mỗi gậy. Chiếm 1 ô thường, được đeo nhiều gậy. Không nội tại.';
    case 'aetherWisp':return '+30 SMPT, +4% tốc chạy mỗi món. Ghép Sách Cũ + 600 vàng. Một ô thường, không nội tại.';
    case 'oldBook':return '+20 SMPT mỗi cuốn. Chiếm 1 ô thường, được đeo nhiều cuốn. Không hiệu ứng.';
    case 'glowingDust':return '+5 điểm hồi kỹ năng mỗi món. Chiếm 1 ô thường, không nội tại.';
    case 'demonBook':return '+25 SMPT · +10 điểm hồi kỹ năng mỗi cuốn. Ghép 1 Sách Cũ + 1 Bụi Lấp Lánh + 400 vàng. Chiếm 1 ô thường; không nội tại.';
    case 'doranHelmet':return DORAN_HELMET_DESCRIPTION;
    case 'silkArmor':return '+15 Giáp mỗi món. Chiếm 1 ô thường, được trang bị nhiều bản. Không nội tại.';
    case 'clothRobe':return '+15 Kháng phép mỗi món. Chiếm 1 ô thường, được trang bị nhiều bản. Không nội tại.';
    case 'giantsBelt':return '+300 HP tối đa mỗi món. Ghép 2 Hồng Ngọc + 300 vàng, nhiều món.';
    case 'jaksho':return '+350 HP, +45 giáp, +45 kháng phép. Vỏ Bọc Hư Không: sau 4s giao tranh, tăng 30% giáp/kháng phép cộng thêm, duy trì đến khi rời giao tranh (5s không gây hoặc nhận sát thương hợp lệ). Một món.';
    case 'unendingDespair':return '+400 HP, +50 giáp, +15 AH. Đau Đớn: trong giao tranh với tướng, quái hoặc boss, cứ 4s gây 30 + 2% HP cộng thêm sát thương phép lên kẻ địch trong 85px, hồi 250% sát thương thực mất HP. Không kích hoạt từ bù nhìn. Một món.';
    case 'bamisCinder':return '+150 HP, +5 AH. Hiến Tế: tự động thiêu đốt kẻ địch trong 58px mỗi giây khi đang đeo, 10 + 1% HP cộng thêm sát thương phép. Không cộng với Khiên Thái Dương. Một món.';
    case 'sunfireAegis':return '+350 HP, +50 giáp, +10 AH. Hiến Tế: tự động thiêu đốt kẻ địch trong 76px mỗi giây khi đang đeo, 20 + 2% HP cộng thêm sát thương phép. Thay thế Hiến Tế Bami. Một món.';
    case 'deadMansPlate':return '+350 HP, +55 giáp, +4% tốc chạy. Nhịp Độ Đáy Sâu: đi bộ/chạy 600px tích đủ 100; đòn đánh thường trúng tiếp theo tiêu hao tất cả, thêm 40 + 10% giáp cộng thêm sát thương vật lý không chí mạng. Giảm 15% cường độ làm chậm. Một món.';
    case 'swiftBelt':return '+200 HP tối đa, +4% tốc chạy mỗi món. Ghép Hồng Ngọc + 500 vàng. Một ô thường, không nội tại.';
    case 'rejuvenationBead':return '+100% hồi máu cơ bản mỗi món (+1 HP/giây). Không tăng bình máu, hút máu hay hồi kỹ năng. Chiếm 1 ô thường, không nội tại.';
    case 'kindlegem':return '+200 HP tối đa, +10 điểm hồi kỹ năng mỗi món; ghép Hồng Ngọc + Bụi Lấp Lánh + 400 vàng. Một ô thường, không nội tại.';
    case 'rubyCrystal':return '+150 HP tối đa mỗi món; chiếm một ô thường, không nội tại.';
    case 'thornmail':return '+200 HP tối đa, +85 giáp. Khi bị địch gây sát thương, phản lại 20 + 10% giáp cộng thêm sát thương phép (không chí mạng, không hút máu, không phản lại sát thương phản). Áp Vết Thương Sâu 40% trong 3s với tướng/boss, 1,5s quái. Ưu tiên nội tại Giáp Gai khi đeo cùng Áo Choàng Gai; chỉ phản một lần mỗi đòn, kể cả đòn có nhiều thành phần sát thương. Ghép Áo Choàng Gai + Giáp Lưới + Hồng Ngọc + 1.500 vàng. Một món.';
    case 'brambleVest':return '+30 Giáp. Khi bị địch gây sát thương, áp dụng Vết Thương Sâu 40% giảm hồi máu lên kẻ gây sát thương: tướng/boss 3 giây, quái 1,5 giây. Không cộng dồn, làm mới thời lượng; nếu đeo Giáp Gai thì chỉ kích hoạt nội tại Giáp Gai. Ghép 2 Giáp Lụa +400 vàng. Một món.';
    case 'chainVest':return '+40 Giáp mỗi món. Ghép 1 Giáp Lụa + 800 vàng. Chiếm 1 ô thường, được đeo nhiều bản.';
    case 'silverCloak':return '+40 Kháng phép mỗi món. Ghép 1 Áo Vải + 800 vàng. Chiếm 1 ô thường, được đeo nhiều bản.';
    case 'guinsoo':return '+30 Công kích, +30 SMPT, +25% tốc đánh. Thịnh Nộ: đòn thường trúng thêm 30 sát thương phép không chí mạng, +8% tốc đánh trong 3 giây mỗi cộng dồn (tối đa 4, làm mới thời gian). Khi đủ cộng dồn, mỗi đòn thứ ba kế tiếp gây 60 sát thương phép riêng của Thịnh Nộ. Ghép Sách Cũ + Cuốc Chim + Cung Gỗ + 1.650 vàng. Một món.';
    case 'witsEnd':return '+50% tốc độ đánh, +45 kháng phép, +20% kháng hiệu ứng. Xé Toạc: đòn thường trúng thêm 30 + 10% SMPT sát thương phép, không chí mạng. Ghép 2 Cung Gỗ + 1 Áo Choàng Bạc + 1.100 vàng. Một món.';
    case 'krakenSlayer':return '+45 Công kích, +40% tốc độ đánh, +4% tốc chạy. Bắn Hạ: mỗi đòn thường trúng thứ ba gây thêm 25 + 5% HP đã mất của tướng sát thương vật lý (quái/boss: 25 + 2% HP đã mất, tối đa 100), không chí mạng. Ghép Lông Đuôi + Rìu Nhanh Nhẹn + Cung Gỗ + 750 vàng. Một món.';
    case 'nashorsTooth':return '+80 SMPT, +50% tốc độ đánh, +15 điểm hồi kỹ năng. Vết Cắt Icathia: đòn thường trúng gây thêm 15 + 15% SMPT sát thương phép, không chí mạng. Ghép Cung Gỗ + Gậy Bùng Nổ + Sách Quỷ + 950 vàng. Một món.';
    case 'twilightBow':return '+30 Công kích, +35% tốc độ đánh. Song Hành Sáng Tối: đòn thường trúng lần lượt Bóng Tối (+30 sát thương phép trước kháng phép), Ánh Sáng (+15 giáp và kháng phép trong 3,5 giây, không cộng dồn). Ghép Rìu Nhanh Nhẹn + Cung Gỗ + 750 vàng. Một món.';
    case 'shieldbow':return '+55 Công kích, +25% chí mạng. Bảo Hiểm Ma Pháp: đòn sát thương khiến HP tụt dưới 30% tạo khiên ngay trên đòn đó: 18% HP tối đa, tối đa 450 (tay dài 14,4%, tối đa 360), trong 3s, hồi 45s. Không chặn đòn kết liễu đặc biệt bỏ qua khiên. Ghép Cuốc Chim + Bó Tên Ánh Sáng + 1.700 vàng. Nhóm Cứu Nguy: không thể đeo cùng Móng Vuốt Sterak; chung hồi chiêu 45s khi đổi món.';
    case 'sterak':return '+450 Máu tối đa, +20% kháng hiệu ứng. Cộng thêm 50% AD gốc theo cấp của tướng, tối đa +100 AD (không có AD cố định, không nhân AD trang bị/nội tại). Sức Mạnh Sterak: đòn khiến HP tụt dưới 30% tạo khiên 20% HP tối đa, tối đa 650 (tay dài 16%, tối đa 520), tăng thêm 30 điểm % kháng hiệu ứng trong 3s, kể cả khi khiên đã vỡ. Hồi 45s. Nhóm Cứu Nguy: không thể đeo cùng Nỏ Tử Thủ; dùng chung hồi chiêu khi đổi món. Ghép Cuốc Chim + Mũi Khoan + Hồng Ngọc + 2.000 vàng.';
    case 'deathDance':return '+60 Công kích, +50 Giáp, +15 điểm hồi kỹ năng. Khiêu Vũ Với Tử Thần: hạ kẻ địch đã trao đổi sát thương trong 3s hồi 10% máu tối đa (tướng/boss), 3% quái thường; không tính bù nhìn, boss rút lui. Đối Mặt Với Cái Chết: chịu thêm 5% sát thương HP, hoãn 25% (tay dài 15%) thành 3 nhịp sát thương chuẩn trong 3s. Nhiều món hoãn: cộng tỷ lệ, trần 45%; 2 món chịu thêm 15%, 3 món 25%; nợ còn nguyên khi hạ địch/tháo đồ. Ghép Ấn Thép + Cuốc Chim + Búa Chiến Caulfield + 1.000 vàng.';
    case 'steelSigil':return '+15 Công kích, +30 Giáp mỗi món. Ghép 2 Giáp Lụa + Kiếm Dài + 200 vàng. Một ô thường, không nội tại.';
    case 'mercurial':return '+70 Công kích, +35 Kháng phép, +10% hút máu đòn đánh. Giải Thuật (chủ động, CD 45s): xóa hiệu ứng bất lợi và miễn hiệu ứng bất lợi 1s, không thể bị chỉ định 0,75s (vẫn nhận sát thương khi kỹ năng vùng/đạn trúng); dùng được khi đang bị khống chế. Không hồi máu, không xóa nợ sát thương Lời Thề Hiệp Sĩ, không phá kịch bản. Ghép Cuốc Chim + Huyết Trượng + Kiếm B.F. + 1.700 vàng.';
    case 'ruinedKing':return '+40 Công kích, +25% tốc đánh, +10% hút máu đòn đánh. Gươm Vô Danh: đòn thường trúng gây thêm sát thương vật lý bằng 9% HP hiện tại (tay dài 6%), tối đa 200 lên quái/boss. Hút Hồn: mỗi đòn thường thứ 3 làm chậm 25% trong 2s. Ghép Huyết Trượng + Cuốc Chim + Cung Gỗ + 1.550 vàng tại Kalista, Quần Đảo Bóng Đêm.';
    case 'shojin':return '+45 Công kích, +400 Máu tối đa. Nội Lực: gây sát thương bằng đòn đánh/kỹ năng nhận +15 điểm hồi kỹ năng trong 3s. Ngoại Lực: kỹ năng trúng tăng 3% sát thương kỹ năng kế tiếp, tối đa 4 cộng dồn (12%), trong 3s; tối đa 1 cộng dồn mỗi 0,25s. Ghép Cuốc Chim + Mũi Khoan + Hồng Ngọc + 1.500 vàng.';
    case 'tunneler':return '+15 Công kích, +200 Máu tối đa mỗi món. Ghép Kiếm Dài + Hồng Ngọc + 400 vàng. Một ô thường, không nội tại.';
    case 'noonquiver':return '+15 Công kích, +20% chí mạng mỗi món. Ghép Kiếm Dài + Áo Choàng Tím + 400 vàng. Một ô thường, không nội tại.';
    case 'collector':return '+60 Công kích, +10 sát lực, +25% chí mạng. Lợi Tức: hạ quái +2–8 vàng, boss +6–24 vàng theo chênh cấp, thay thế Lưỡi Hái. Kết Liễu: đòn gây mất HP khiến mục tiêu còn dưới 5% HP tối đa sẽ kết liễu ngay (100%), không phá mốc máu khóa của kịch bản. Ghép Cuốc Chim + Dao Hung Tàn + Áo Choàng Tím + Lưỡi Hái + 1.050 vàng. Một món.';
    case 'statikkShiv':return '+45 Công kích, +45 SMPT, +30% tốc đánh, +4% tốc chạy. Tích Điện: đi bộ tích 1 điểm/24px, đòn thường trúng +15 (6 cơ bản +9 Điện Giật). Đủ 100, đòn tiếp Phóng Điện gây 60 phép lên tướng hoặc 90 phép lên quái, nảy tối đa 4–7 mục tiêu theo cấp, áp dụng hiệu ứng trên đòn đánh lên mục tiêu phụ; không tự nảy lại. Ghép Ná Cao Su Trinh Sát + Linh Hồn Lạc Lõng + Cuốc Chim + 1.300 vàng.';
    case 'scoutSlingshot':return '+20% tốc độ đánh. Hồng Tâm: đòn đánh thường trúng địch gây thêm 15 + 10% SMPT sát thương phép, làm chậm 90% trong 0,5 giây; hồi chiêu 6 giây. Ghép 2 Dao Găm + 500 vàng. Chỉ trang bị một món.';
    case 'recurveBow':return '+15% Tốc độ đánh. Nhói Đau: mỗi đòn đánh thường gây thêm 15 sát thương vật lý cố định trước giáp, không chí mạng và không áp dụng kỹ năng. Ghép 1 Dao Găm + 750 vàng. Chỉ trang bị một món.';
    case 'agileAxe':return '+20 Công kích, +20% tốc độ đánh; ghép 2 Kiếm Dài + 1 Dao Găm + 300 vàng. Không nội tại, mỗi món chiếm một ô thường.';
    case 'serpentsFang':return '+55 Công kích, +15 sát lực. Phá Khiên: gây sát thương giảm lá chắn nhận được 50% (tay dài 35%) trong 3s; lần đầu trúng tướng chưa chịu hiệu ứng cũng giảm lá chắn hiện tại, đòn tiếp chỉ làm mới thời gian. Ghép Dao Hung Tàn + Cuốc Chim + 1.500 vàng. Một món.';
    case 'caulfieldsWarhammer':return '+20 Công kích, +10 điểm hồi kỹ năng mỗi món. Ghép 2 Kiếm Dài + Bụi Lấp Lánh + 400 vàng. Một ô thường, không nội tại.';
    case 'serratedDirk':return '+20 Công kích. Cào Xé: +10 sát lực (xuyên 10 điểm giáp vật lý của mục tiêu cho riêng người mang). Ghép 2 Kiếm Dài + 300 vàng. Một món.';
    case 'bloodthirster':return '+80 Công kích, +15% hút máu đòn đánh. Huyết Kiếm: hồi máu dư từ hút máu đòn đánh tạo khiên tối đa 10% HP tối đa; tan sau 5s không tạo thêm khiên. Dưới 30% HP, tăng hút máu của món lên 30% trong 2s, hồi 20s. Ghép Kiếm B.F. + Cuốc Chim + Huyết Trượng + 1.200 vàng. Một món.';
    case 'vampiricScepter':return '+15 Công kích, +7% hút máu đòn đánh thường mỗi món. Hồi theo sát thương đòn thường sau giảm thiểu, không hút từ kỹ năng. Ghép Kiếm Dài + 600 vàng. Một ô thường.';
    case 'infinityEdge':return '+75 Công kích, +25% tỉ lệ chí mạng. Nội tại: mỗi đòn chí mạng hợp lệ gây thêm sát thương vật lý bằng 30% tổng Công kích, không chí mạng lần nữa. Ghép Kiếm B.F. + Cuốc Chim + Áo Choàng Tím + 1.600 vàng. Một món.';
    case 'bfSword':return '+40 Công kích mỗi món. Không nội tại, mỗi món chiếm 1 ô thường.';
    case 'pickaxe':return '+25 Công kích mỗi món. Không nội tại, mỗi món chiếm 1 ô thường.';
    case 'blackCleaver':return '+450 HP tối đa, +50 Công kích, +15 điểm hồi kỹ năng. Nghiền Vụn: gây sát thương vật lý giảm 6% giáp mục tiêu trong 6s, tối đa 5 cộng dồn (30%). Hăng Hái: gây sát thương vật lý cộng 15 tốc chạy trong 2s (tay dài 7,5); làm mới, không cộng dồn với Cuồng Bạo. Ghép Búa Gỗ + Hoả Ngọc + Cuốc Chim + 1.100 vàng. Một món.';
    case 'phage':return '+200 HP tối đa, +20 Công kích. Cuồng Bạo: đòn đánh thường trúng mục tiêu cộng thẳng 10 tốc độ di chuyển trong 2s (tay dài 5); đánh tiếp làm mới thời gian, không cộng dồn. Ghép Hồng Ngọc + Kiếm Dài + 500 vàng. Một món.';
    case 'tailFeather':return '+15 Công kích và +4% tốc chạy mỗi món; ghép 1 Kiếm Dài + 400 vàng. Chiếm 1 ô thường, không nội tại.';
    case 'songSwords':return '+15% tốc độ đánh, +15 điểm phần trăm tỉ lệ chí mạng, +4% tốc chạy; ghép 1 Dao Găm + 1 Áo Choàng Tím + 500 vàng. Mỗi món chiếm một ô thường.';
    case 'critCloak':return '+15 điểm phần trăm tỉ lệ chí mạng mỗi món. Đeo nhiều món nếu còn ô thường; tối đa 100% tỉ lệ chí mạng.';
    case 'dagger':return '+10% Tốc độ đánh mỗi món. Không nội tại; đeo nhiều món nếu còn ô thường.';
    case 'longSword':return '+15 Công kích mỗi món. Không nội tại; đeo nhiều món nếu còn ô.';
    case 'eclipseReworked':return '+60 Công kích, +15 điểm hồi kỹ năng. Ánh Trăng Công Kích: 2 đòn đánh hoặc kỹ năng riêng biệt lên cùng tướng trong 2s gây thêm 6% máu tối đa (tay dài 4%) sát thương vật lý, tạo khiên 100 +30% AD cộng thêm (tay dài 60 +15%) trong 2s. Hồi 6s. Búa Chiến Caulfield + Cuốc Chim + Kiếm Dài + 1.400 vàng.';
    case 'eclipse':return 'Tạm khóa: không thể mua hoặc trang bị, không có chỉ số hay nội tại. Vật phẩm cũ vẫn được giữ trong ba lô và có thể bán.';
    case 'guardianSword':return '+35 Công kích · +100 HP · +10 điểm hồi kỹ năng. Chỉ trang bị một cái; không nội tại.';
    case 'knightsVow':return '+200 HP tối đa, +40 giáp, +10 điểm hồi kỹ năng, +100% hồi HP cơ bản. Hy Sinh Xứng Đáng: 30% sát thương thực nhận vào HP chuyển thành sát thương chuẩn theo 3 tick, mỗi giây một tick; 70% nhận ngay. Không chuyển sát thương kết liễu. Ghép Hoả Ngọc + Giáp Lưới + Ngọc Lục Bảo +1.800 vàng. Một món. Nhiều món hoãn: cộng tỷ lệ tối đa 45%; 2 món chịu thêm 15% sát thương HP, 3 món 25%. Lời Thề đeo một mình không tăng damage nhận.';
    case 'mejai':return '+100 SMPT · +200 HP · +10 điểm hồi kỹ năng. Vinh quang: mỗi quái/boss không thấp hơn người chơi quá 5 cấp +1 stack (+3 SMPT), tối đa 25. Chết mất nửa stack. Chỉ đeo một cuốn. Ghép 1 Sách Quỷ + 1 Phong ấn hắc ám + 3.950 vàng.';
  }
}
export function getEquippedMoveSpeedBonus(owned?:PlayerSaveData['ioniaGear']):number {
  const id=equippedGearInSlot(owned,'boots');
  const gear=id?IONIA_GEAR[id]:undefined;
  return gear&&'moveSpeed' in gear?gear.moveSpeed:0;
}
export function getEquippedAttackSpeedBonus(owned?:PlayerSaveData['ioniaGear']):number {
  return (isIoniaGearEquipped(owned,'ruinedKing')?IONIA_GEAR.ruinedKing.attackSpeed:0)+(isIoniaGearEquipped(owned,'statikkShiv')?IONIA_GEAR.statikkShiv.attackSpeed:0)+(isIoniaGearEquipped(owned,'guinsoo')?IONIA_GEAR.guinsoo.attackSpeed:0)+(isIoniaGearEquipped(owned,'witsEnd')?IONIA_GEAR.witsEnd.attackSpeed:0)+(isIoniaGearEquipped(owned,'krakenSlayer')?IONIA_GEAR.krakenSlayer.attackSpeed:0)+(isIoniaGearEquipped(owned,'nashorsTooth')?IONIA_GEAR.nashorsTooth.attackSpeed:0)+(isIoniaGearEquipped(owned,'twilightBow')?IONIA_GEAR.twilightBow.attackSpeed:0)+(isIoniaGearEquipped(owned,'scoutSlingshot')?IONIA_GEAR.scoutSlingshot.attackSpeed:0)+Math.min(QUICK_ITEM_CAPACITY,gearCount(owned,'agileAxe'))*IONIA_GEAR.agileAxe.attackSpeed+Math.min(QUICK_ITEM_CAPACITY,gearCount(owned,'songSwords'))*IONIA_GEAR.songSwords.attackSpeed+Math.min(QUICK_ITEM_CAPACITY,gearCount(owned,'dagger'))*IONIA_GEAR.dagger.attackSpeed+(isIoniaGearEquipped(owned,'recurveBow')?IONIA_GEAR.recurveBow.attackSpeed:0);
}
export function getEquippedLethality(owned?:PlayerSaveData['ioniaGear']):number {
 return (isIoniaGearEquipped(owned,'collector')?IONIA_GEAR.collector.lethality:0)+(isIoniaGearEquipped(owned,'serpentsFang')?IONIA_GEAR.serpentsFang.lethality:0)+(isIoniaGearEquipped(owned,'serratedDirk')?IONIA_GEAR.serratedDirk.lethality:0);
}
export function getEquippedLifesteal(owned?:PlayerSaveData['ioniaGear']):number {
 return (isIoniaGearEquipped(owned,'mercurial')?IONIA_GEAR.mercurial.lifesteal:0)+(isIoniaGearEquipped(owned,'ruinedKing')?IONIA_GEAR.ruinedKing.lifesteal:0)+(isIoniaGearEquipped(owned,'bloodthirster')?IONIA_GEAR.bloodthirster.lifesteal:0)+Math.min(QUICK_ITEM_CAPACITY,gearCount(owned,'vampiricScepter'))*IONIA_GEAR.vampiricScepter.lifesteal;
}
export function getEquippedCritChanceBonus(owned?:PlayerSaveData['ioniaGear']):number {
  return (isIoniaGearEquipped(owned,'shieldbow')?IONIA_GEAR.shieldbow.critChance:0)+Math.min(QUICK_ITEM_CAPACITY,gearCount(owned,'noonquiver'))*IONIA_GEAR.noonquiver.critChance+(isIoniaGearEquipped(owned,'collector')?IONIA_GEAR.collector.critChance:0)+(isIoniaGearEquipped(owned,'infinityEdge')?IONIA_GEAR.infinityEdge.critChance:0)+Math.min(QUICK_ITEM_CAPACITY,gearCount(owned,'songSwords'))*IONIA_GEAR.songSwords.critChance+Math.min(QUICK_ITEM_CAPACITY,gearCount(owned,'critCloak'))*IONIA_GEAR.critCloak.critChance;
}
export function getWitsEndHitDamage(owned:PlayerSaveData['ioniaGear'],ap:number):number {
  return isIoniaGearEquipped(owned,'witsEnd')?30+.10*Math.max(0,ap):0;
}
export function getNashorHitDamage(owned:PlayerSaveData['ioniaGear'],ap:number):number {
  return isIoniaGearEquipped(owned,'nashorsTooth')?15+.15*Math.max(0,ap):0;
}
export function getEquippedBasicHitPhysicalBonus(owned?:PlayerSaveData['ioniaGear']):number {
  return isIoniaGearEquipped(owned,'recurveBow')?IONIA_GEAR.recurveBow.onHitPhysical:0;
}
export const getIoniaGearIcon = (id:IoniaGear):string => IONIA_GEAR[id].icon;

export function getDoranShieldReduction(damage:number,hp:number,maxHp:number,trueDamage:boolean):number {
  if (!Number.isFinite(damage) || damage<=0 || !Number.isFinite(hp) || !Number.isFinite(maxHp) || maxHp<=0) return 0;
  const missingPercent = Math.floor(Math.max(0,Math.min(100,(1-hp/maxHp)*100))+1e-9);
  // Damage in the engine resolves to whole HP; floor so the cap is never exceeded.
  return Math.floor(Math.min(missingPercent * (trueDamage?.5:1),damage * (trueDamage?.2:.4)));
}

export function scytheKillGold(owned:PlayerSaveData['ioniaGear'],boss:boolean,playerLevel:number,enemyBaseLevel:number):number {
  const item=isIoniaGearEquipped(owned,'collector')?IONIA_GEAR.collector:isIoniaGearEquipped(owned,'scythe')?IONIA_GEAR.scythe:undefined;
  if(!item)return 0;
  const gap=Math.max(0,Math.floor(playerLevel)-Math.floor(enemyBaseLevel));
  const tier=gap<=1?4:gap<=3?3:gap<=5?2:1;
  return Math.max(1,Math.floor((boss?item.bossGold:item.monsterGold)*tier/4));
}

export function ioniaGearBonus(owned?: PlayerSaveData['ioniaGear'],darkSealStacks=0,mejaiStacks=0) {
  const sealEquipped=isIoniaGearEquipped(owned,'darkSeal');
  const helmetEquipped=isIoniaGearEquipped(owned,'doranHelmet');
  return { armor:(isIoniaGearEquipped(owned,'deathDance')?IONIA_GEAR.deathDance.armor:0)+Math.min(QUICK_ITEM_CAPACITY,gearCount(owned,'steelSigil'))*IONIA_GEAR.steelSigil.armor+(isIoniaGearEquipped(owned,'jaksho')?IONIA_GEAR.jaksho.armor:0)+(isIoniaGearEquipped(owned,'unendingDespair')?IONIA_GEAR.unendingDespair.armor:0)+(isIoniaGearEquipped(owned,'sunfireAegis')?IONIA_GEAR.sunfireAegis.armor:0)+(isIoniaGearEquipped(owned,'deadMansPlate')?IONIA_GEAR.deadMansPlate.armor:0)+(isIoniaGearEquipped(owned,'knightsVow')?IONIA_GEAR.knightsVow.armor:0)+(isIoniaGearEquipped(owned,'thornmail')?IONIA_GEAR.thornmail.armor:0)+(isIoniaGearEquipped(owned,'brambleVest')?IONIA_GEAR.brambleVest.armor:0)+Math.min(QUICK_ITEM_CAPACITY,gearCount(owned,'silkArmor'))*IONIA_GEAR.silkArmor.armor+Math.min(QUICK_ITEM_CAPACITY,gearCount(owned,'chainVest'))*IONIA_GEAR.chainVest.armor, magicResist:(isIoniaGearEquipped(owned,'mercurial')?IONIA_GEAR.mercurial.magicResist:0)+(isIoniaGearEquipped(owned,'jaksho')?IONIA_GEAR.jaksho.magicResist:0)+(isIoniaGearEquipped(owned,'witsEnd')?IONIA_GEAR.witsEnd.magicResist:0)+Math.min(QUICK_ITEM_CAPACITY,gearCount(owned,'clothRobe'))*IONIA_GEAR.clothRobe.magicResist+Math.min(QUICK_ITEM_CAPACITY,gearCount(owned,'silverCloak'))*IONIA_GEAR.silverCloak.magicResist, attack: (isIoniaGearEquipped(owned,'deathDance')?IONIA_GEAR.deathDance.attack:0)+Math.min(QUICK_ITEM_CAPACITY,gearCount(owned,'steelSigil'))*IONIA_GEAR.steelSigil.attack+(isIoniaGearEquipped(owned,'mercurial')?IONIA_GEAR.mercurial.attack:0)+(isIoniaGearEquipped(owned,'ruinedKing')?IONIA_GEAR.ruinedKing.attack:0)+(isIoniaGearEquipped(owned,'shojin')?IONIA_GEAR.shojin.attack:0)+Math.min(QUICK_ITEM_CAPACITY,gearCount(owned,'tunneler'))*IONIA_GEAR.tunneler.attack+(isIoniaGearEquipped(owned,'shieldbow')?IONIA_GEAR.shieldbow.attack:0)+Math.min(QUICK_ITEM_CAPACITY,gearCount(owned,'noonquiver'))*IONIA_GEAR.noonquiver.attack+(isIoniaGearEquipped(owned,'collector')?IONIA_GEAR.collector.attack:0)+(isIoniaGearEquipped(owned,'statikkShiv')?IONIA_GEAR.statikkShiv.attack:0)+(isIoniaGearEquipped(owned,'eclipseReworked')?IONIA_GEAR.eclipseReworked.attack:0)+(isIoniaGearEquipped(owned,'serpentsFang')?IONIA_GEAR.serpentsFang.attack:0)+Math.min(QUICK_ITEM_CAPACITY,gearCount(owned,'caulfieldsWarhammer'))*IONIA_GEAR.caulfieldsWarhammer.attack+(isIoniaGearEquipped(owned,'serratedDirk')?IONIA_GEAR.serratedDirk.attack:0)+(isIoniaGearEquipped(owned,'bloodthirster')?IONIA_GEAR.bloodthirster.attack:0)+(isIoniaGearEquipped(owned,'infinityEdge')?IONIA_GEAR.infinityEdge.attack:0)+(isIoniaGearEquipped(owned,'blackCleaver')?IONIA_GEAR.blackCleaver.attack:0)+(isIoniaGearEquipped(owned,'phage')?IONIA_GEAR.phage.attack:0)+(isIoniaGearEquipped(owned,'hextechGunblade')?45:0)+(isIoniaGearEquipped(owned,'guinsoo')?IONIA_GEAR.guinsoo.attack:0)+(isIoniaGearEquipped(owned,'krakenSlayer')?IONIA_GEAR.krakenSlayer.attack:0)+(isIoniaGearEquipped(owned,'twilightBow')?IONIA_GEAR.twilightBow.attack:0)+(isIoniaGearEquipped(owned,'doranBlade') ? IONIA_GEAR.doranBlade.attack : 0)+(isIoniaGearEquipped(owned,'scythe')?IONIA_GEAR.scythe.attack:0)+(isIoniaGearEquipped(owned,'guardianSword')?IONIA_GEAR.guardianSword.attack:0)+(isIoniaGearEquipped(owned,'eclipse')?IONIA_GEAR.eclipse.attack:0)+Math.min(QUICK_ITEM_CAPACITY,gearCount(owned,'longSword'))*IONIA_GEAR.longSword.attack+Math.min(QUICK_ITEM_CAPACITY,gearCount(owned,'agileAxe'))*IONIA_GEAR.agileAxe.attack+Math.min(QUICK_ITEM_CAPACITY,gearCount(owned,'tailFeather'))*IONIA_GEAR.tailFeather.attack+Math.min(QUICK_ITEM_CAPACITY,gearCount(owned,'pickaxe'))*IONIA_GEAR.pickaxe.attack+Math.min(QUICK_ITEM_CAPACITY,gearCount(owned,'bfSword'))*IONIA_GEAR.bfSword.attack+Math.min(QUICK_ITEM_CAPACITY,gearCount(owned,'vampiricScepter'))*IONIA_GEAR.vampiricScepter.attack, defense: (isIoniaGearEquipped(owned,'doran') ? IONIA_GEAR.doran.defense : 0)+(helmetEquipped?IONIA_GEAR.doranHelmet.defense:0)+(isIoniaGearEquipped(owned,'knightsVow')?IONIA_GEAR.knightsVow.defense:0), magicPower: (isIoniaGearEquipped(owned,'statikkShiv')?IONIA_GEAR.statikkShiv.magicPower:0)+Math.min(QUICK_ITEM_CAPACITY,gearCount(owned,'aetherWisp'))*IONIA_GEAR.aetherWisp.magicPower+(isIoniaGearEquipped(owned,'hextechAlternator')?45:0)+(isIoniaGearEquipped(owned,'hextechProtobelt')?60:0)+(isIoniaGearEquipped(owned,'hextechRevolver')?40:0)+(isIoniaGearEquipped(owned,'hextechGunblade')?90:0)+(isIoniaGearEquipped(owned,'hextechGlp')?80:0)+(isIoniaGearEquipped(owned,'guinsoo')?IONIA_GEAR.guinsoo.magicPower:0)+(isIoniaGearEquipped(owned,'nashorsTooth')?IONIA_GEAR.nashorsTooth.magicPower:0)+(isIoniaGearEquipped(owned,'doranRing') ? IONIA_GEAR.doranRing.magicPower : 0)+(sealEquipped?IONIA_GEAR.darkSeal.magicPower+sanitizeDarkSealStacks(darkSealStacks)/2:0)+Math.min(QUICK_ITEM_CAPACITY,gearCount(owned,'oldBook'))*IONIA_GEAR.oldBook.magicPower+Math.min(QUICK_ITEM_CAPACITY,gearCount(owned,'blastingWand'))*IONIA_GEAR.blastingWand.magicPower+Math.min(QUICK_ITEM_CAPACITY,gearCount(owned,'demonBook'))*IONIA_GEAR.demonBook.magicPower+(isIoniaGearEquipped(owned,'mejai')?IONIA_GEAR.mejai.magicPower+3*sanitizeMejaiStacks(mejaiStacks):0), maxHp:(isIoniaGearEquipped(owned,'sterak')?IONIA_GEAR.sterak.maxHp:0)+(isIoniaGearEquipped(owned,'shojin')?IONIA_GEAR.shojin.maxHp:0)+Math.min(QUICK_ITEM_CAPACITY,gearCount(owned,'tunneler'))*IONIA_GEAR.tunneler.maxHp+(isIoniaGearEquipped(owned,'blackCleaver')?IONIA_GEAR.blackCleaver.maxHp:0)+(isIoniaGearEquipped(owned,'phage')?IONIA_GEAR.phage.maxHp:0)+(isIoniaGearEquipped(owned,'hextechProtobelt')?300:0)+Math.min(QUICK_ITEM_CAPACITY,gearCount(owned,'giantsBelt'))*IONIA_GEAR.giantsBelt.maxHp+(isIoniaGearEquipped(owned,'jaksho')?IONIA_GEAR.jaksho.maxHp:0)+(isIoniaGearEquipped(owned,'unendingDespair')?IONIA_GEAR.unendingDespair.maxHp:0)+(isIoniaGearEquipped(owned,'bamisCinder')?IONIA_GEAR.bamisCinder.maxHp:0)+(isIoniaGearEquipped(owned,'sunfireAegis')?IONIA_GEAR.sunfireAegis.maxHp:0)+(isIoniaGearEquipped(owned,'deadMansPlate')?IONIA_GEAR.deadMansPlate.maxHp:0)+(isIoniaGearEquipped(owned,'thornmail')?IONIA_GEAR.thornmail.maxHp:0)+Math.min(QUICK_ITEM_CAPACITY,gearCount(owned,'rubyCrystal'))*IONIA_GEAR.rubyCrystal.maxHp+Math.min(QUICK_ITEM_CAPACITY,gearCount(owned,'kindlegem'))*IONIA_GEAR.kindlegem.maxHp+Math.min(QUICK_ITEM_CAPACITY,gearCount(owned,'swiftBelt'))*IONIA_GEAR.swiftBelt.maxHp+(sealEquipped?IONIA_GEAR.darkSeal.maxHp:0)+(helmetEquipped?IONIA_GEAR.doranHelmet.maxHp:0)+(isIoniaGearEquipped(owned,'knightsVow')?IONIA_GEAR.knightsVow.maxHp:0)+(isIoniaGearEquipped(owned,'guardianSword')?IONIA_GEAR.guardianSword.maxHp:0)+(isIoniaGearEquipped(owned,'eclipse')?IONIA_GEAR.eclipse.maxHp:0)+(isIoniaGearEquipped(owned,'mejai')?IONIA_GEAR.mejai.maxHp:0), omnivamp: (isIoniaGearEquipped(owned,'hextechGunblade')?.15:0)+(isIoniaGearEquipped(owned,'doranBlade') ? IONIA_GEAR.doranBlade.omnivamp : 0)+(isIoniaGearEquipped(owned,'bootsImmortal')?.03:0) };
}

export function ioniaGearResistance(gear:PlayerSaveData['ioniaGear'],kind:'physical'|'magic'|'true'):number{
  if(kind==='true')return 0;const bonus=ioniaGearBonus(gear);return bonus.defense+(kind==='magic'?bonus.magicResist:bonus.armor);
}

/** Omnivamp uses resolved damage after mitigation, before shield and HP caps. */
export function getOmnivampHeal(resolvedDamage:number,hp:number,maxHp:number,ratio:number):number {
  if (!Number.isFinite(resolvedDamage)||!Number.isFinite(hp)||!Number.isFinite(maxHp)||!Number.isFinite(ratio)||hp<=0||resolvedDamage<=0||ratio<=0) return 0;
  return Math.max(0,Math.min(maxHp-hp,resolvedDamage*ratio));
}
