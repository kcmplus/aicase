import {esc} from './art.js';

export const US_STATES=[['AL','Alabama'],['AK','Alaska'],['AZ','Arizona'],['AR','Arkansas'],['CA','California'],['CO','Colorado'],['CT','Connecticut'],['DE','Delaware'],['DC','District of Columbia'],['FL','Florida'],['GA','Georgia'],['HI','Hawaii'],['ID','Idaho'],['IL','Illinois'],['IN','Indiana'],['IA','Iowa'],['KS','Kansas'],['KY','Kentucky'],['LA','Louisiana'],['ME','Maine'],['MD','Maryland'],['MA','Massachusetts'],['MI','Michigan'],['MN','Minnesota'],['MS','Mississippi'],['MO','Missouri'],['MT','Montana'],['NE','Nebraska'],['NV','Nevada'],['NH','New Hampshire'],['NJ','New Jersey'],['NM','New Mexico'],['NY','New York'],['NC','North Carolina'],['ND','North Dakota'],['OH','Ohio'],['OK','Oklahoma'],['OR','Oregon'],['PA','Pennsylvania'],['RI','Rhode Island'],['SC','South Carolina'],['SD','South Dakota'],['TN','Tennessee'],['TX','Texas'],['UT','Utah'],['VT','Vermont'],['VA','Virginia'],['WA','Washington'],['WV','West Virginia'],['WI','Wisconsin'],['WY','Wyoming']];
const US_STATE_ZH_ALIASES={CA:'加州 加利福尼亚',NY:'纽约',TX:'德州 德克萨斯',FL:'佛州 佛罗里达',WA:'华盛顿州 西雅图',IL:'伊利诺伊 芝加哥',MA:'麻省 马萨诸塞 波士顿',NJ:'新泽西',GA:'佐治亚 亚特兰大',NV:'内华达 拉斯维加斯',CO:'科罗拉多',PA:'宾夕法尼亚 费城',AZ:'亚利桑那',OR:'俄勒冈',NC:'北卡',VA:'弗吉尼亚',MI:'密歇根',OH:'俄亥俄',MD:'马里兰',DC:'华盛顿特区'};
const CA_PROVINCES=[['AB','Alberta'],['BC','British Columbia'],['MB','Manitoba'],['NB','New Brunswick'],['NL','Newfoundland and Labrador'],['NS','Nova Scotia'],['NT','Northwest Territories'],['NU','Nunavut'],['ON','Ontario'],['PE','Prince Edward Island'],['QC','Quebec'],['SK','Saskatchewan'],['YT','Yukon']];
const AU_STATES=[['NSW','New South Wales'],['VIC','Victoria'],['QLD','Queensland'],['WA','Western Australia'],['SA','South Australia'],['TAS','Tasmania'],['ACT','Australian Capital Territory'],['NT','Northern Territory']];

// Format for non-code regions: [code, enLabel, zhLabel, extraAliases]
const CN_PROVINCES=[
 ['Beijing','Beijing','北京市 (Beijing)','bj 北京'],
 ['Shanghai','Shanghai','上海市 (Shanghai)','sh 上海'],
 ['Tianjin','Tianjin','天津市 (Tianjin)','tj 天津'],
 ['Chongqing','Chongqing','重庆市 (Chongqing)','cq 重庆'],
 ['Guangdong','Guangdong','广东省 (Guangdong)','gd 广东 深圳 广州'],
 ['Zhejiang','Zhejiang','浙江省 (Zhejiang)','zj 浙江 杭州 宁波'],
 ['Jiangsu','Jiangsu','江苏省 (Jiangsu)','js 江苏 南京 苏州'],
 ['Fujian','Fujian','福建省 (Fujian)','fj 福建 福州 厦门'],
 ['Shandong','Shandong','山东省 (Shandong)','sd 山东 青岛 济南'],
 ['Sichuan','Sichuan','四川省 (Sichuan)','sc 四川 成都'],
 ['Hubei','Hubei','湖北省 (Hubei)','hb 湖北 武汉'],
 ['Hunan','Hunan','湖南省 (Hunan)','hn 湖南 长沙'],
 ['Henan','Henan','河南省 (Henan)','ha 河南 郑州'],
 ['Hebei','Hebei','河北省 (Hebei)','he 河北'],
 ['Anhui','Anhui','安徽省 (Anhui)','ah 安徽 合肥'],
 ['Jiangxi','Jiangxi','江西省 (Jiangxi)','jx 江西 南昌'],
 ['Liaoning','Liaoning','辽宁省 (Liaoning)','ln 辽宁 沈阳 大连'],
 ['Jilin','Jilin','吉林省 (Jilin)','jl 吉林 长春'],
 ['Heilongjiang','Heilongjiang','黑龙江省 (Heilongjiang)','hlj 黑龙江 哈尔滨'],
 ['Shaanxi','Shaanxi','陕西省 (Shaanxi)','sn 陕西 西安'],
 ['Shanxi','Shanxi','山西省 (Shanxi)','sx 山西 太原'],
 ['Yunnan','Yunnan','云南省 (Yunnan)','yn 云南 昆明'],
 ['Guizhou','Guizhou','贵州省 (Guizhou)','gz 贵州 贵阳'],
 ['Guangxi','Guangxi','广西壮族自治区 (Guangxi)','gx 广西 南宁'],
 ['Hainan','Hainan','海南省 (Hainan)','hi 海南 海口 三亚'],
 ['Inner Mongolia','Inner Mongolia','内蒙古自治区 (Inner Mongolia)','nm 内蒙古'],
 ['Xinjiang','Xinjiang','新疆维吾尔自治区 (Xinjiang)','xj 新疆'],
 ['Gansu','Gansu','甘肃省 (Gansu)','gs 甘肃 兰州'],
 ['Ningxia','Ningxia','宁夏回族自治区 (Ningxia)','nx 宁夏'],
 ['Qinghai','Qinghai','青海省 (Qinghai)','qh 青海'],
 ['Tibet','Tibet','西藏自治区 (Tibet)','xz 西藏 拉萨']
];
const UK_REGIONS=[
 ['Greater London','Greater London','大伦敦 (Greater London)','伦敦 london'],
 ['Greater Manchester','Greater Manchester','大曼彻斯特 (Greater Manchester)','曼彻斯特 manchester'],
 ['West Midlands','West Midlands','西米德兰兹 (West Midlands)','伯明翰 birmingham'],
 ['West Yorkshire','West Yorkshire','西约克郡 (West Yorkshire)','利兹 leeds'],
 ['Scotland','Scotland','苏格兰 (Scotland)','edinburgh glasgow 爱丁堡 格拉斯哥'],
 ['Wales','Wales','威尔士 (Wales)','cardiff 卡迪夫'],
 ['Northern Ireland','Northern Ireland','北爱尔兰 (Northern Ireland)','belfast 贝尔法斯特'],
 ['South East England','South East England','东南英格兰 (South East England)','oxford brighton'],
 ['South West England','South West England','西南英格兰 (South West England)','bristol 布里斯托'],
 ['East of England','East of England','东英格兰 (East of England)','cambridge 剑桥']
];
const JP_PREFECTURES=[
 ['Tokyo','Tokyo','东京都 (Tokyo)','东京 tokyo'],
 ['Osaka','Osaka','大阪府 (Osaka)','大阪 osaka'],
 ['Kanagawa','Kanagawa','神奈川县 (Kanagawa)','神奈川 yokohama 横滨'],
 ['Kyoto','Kyoto','京都府 (Kyoto)','京都 kyoto'],
 ['Aichi','Aichi','爱知县 (Aichi)','爱知 nagoya 名古屋'],
 ['Hokkaido','Hokkaido','北海道 (Hokkaido)','北海道 sapporo 札幌'],
 ['Fukuoka','Fukuoka','福冈县 (Fukuoka)','福冈 fukuoka'],
 ['Chiba','Chiba','千叶县 (Chiba)','千叶 chiba'],
 ['Saitama','Saitama','埼玉县 (Saitama)','埼玉 saitama'],
 ['Hyogo','Hyogo','兵库县 (Hyogo)','兵库 kobe 神户']
];
const SG_REGIONS=[
 ['Central','Central','中区 (Central)','中区'],
 ['East','East','东区 (East)','东区'],
 ['North','North','北区 (North)','北区'],
 ['North-East','North-East','东北区 (North-East)','东北区'],
 ['West','West','西区 (West)','西区']
];
const HK_REGIONS=[
 ['Hong Kong Island','Hong Kong Island','香港岛 (Hong Kong Island)','港岛 hk island'],
 ['Kowloon','Kowloon','九龙 (Kowloon)','九龙'],
 ['New Territories','New Territories','新界 (New Territories)','新界']
];
const TW_REGIONS=[
 ['Taipei','Taipei','台北市 (Taipei)','台北'],
 ['New Taipei','New Taipei','新北市 (New Taipei)','新北'],
 ['Taichung','Taichung','台中市 (Taichung)','台中'],
 ['Kaohsiung','Kaohsiung','高雄市 (Kaohsiung)','高雄'],
 ['Taoyuan','Taoyuan','桃园市 (Taoyuan)','桃园'],
 ['Tainan','Tainan','台南市 (Tainan)','台南'],
 ['Hsinchu','Hsinchu','新竹市 (Hsinchu)','新竹']
];
const DE_STATES=[
 ['Berlin','Berlin','柏林 (Berlin)','柏林'],
 ['Bavaria','Bavaria','巴伐利亚 (Bavaria)','慕尼黑 munich'],
 ['Hamburg','Hamburg','汉堡 (Hamburg)','汉堡'],
 ['Hesse','Hesse','黑森 (Hesse)','法兰克福 frankfurt'],
 ['North Rhine-Westphalia','North Rhine-Westphalia','北威州 (NRW)','科隆 cologne dusseldorf'],
 ['Baden-Württemberg','Baden-Württemberg','巴符州 (Baden-Württemberg)','斯图加特 stuttgart']
];
const FR_REGIONS=[
 ['Île-de-France','Île-de-France','法兰西岛 (Île-de-France)','巴黎 paris'],
 ['Auvergne-Rhône-Alpes','Auvergne-Rhône-Alpes','奥弗涅-罗讷-阿尔卑斯 (Lyon)','里昂 lyon'],
 ['Provence-Alpes-Côte d\'Azur','Provence-Alpes-Côte d\'Azur','普罗旺斯-蔚蓝海岸 (PACA)','马赛 尼斯 marseille nice'],
 ['Nouvelle-Aquitaine','Nouvelle-Aquitaine','新阿基坦 (Bordeaux)','波尔多 bordeaux'],
 ['Occitanie','Occitanie','奥克西塔尼 (Toulouse)','图卢兹 toulouse']
];

// City entries can be a string (English in both locales) or [en, zh] pair.
export const CITIES_BY_REGION={
 // United States
 'United States:CA':['Los Angeles','San Francisco','San Diego','San Jose','Irvine','Pasadena','Santa Monica','Oakland','Sacramento','Palo Alto','Beverly Hills','Long Beach','Anaheim','Sunnyvale','Cupertino'],
 'United States:NY':['New York','Brooklyn','Queens','Manhattan','Flushing','Bronx','Buffalo','Rochester','Albany','Yonkers','Syracuse'],
 'United States:TX':['Houston','Dallas','Austin','San Antonio','Fort Worth','Plano','Arlington','El Paso'],
 'United States:FL':['Miami','Orlando','Tampa','Jacksonville','Fort Lauderdale','St. Petersburg','Boca Raton'],
 'United States:WA':['Seattle','Bellevue','Redmond','Tacoma','Kirkland','Spokane','Vancouver'],
 'United States:IL':['Chicago','Naperville','Evanston','Schaumburg','Aurora'],
 'United States:MA':['Boston','Cambridge','Somerville','Newton','Quincy','Worcester'],
 'United States:NJ':['Jersey City','Hoboken','Newark','Edison','Princeton','Fort Lee'],
 'United States:GA':['Atlanta','Alpharetta','Duluth','Marietta','Savannah'],
 'United States:NV':['Las Vegas','Henderson','Reno'],
 'United States:CO':['Denver','Boulder','Colorado Springs','Aurora'],
 'United States:PA':['Philadelphia','Pittsburgh','Allentown'],
 'United States:AZ':['Phoenix','Scottsdale','Tempe','Tucson','Mesa'],
 'United States:OR':['Portland','Beaverton','Eugene','Salem'],
 'United States:NC':['Charlotte','Raleigh','Durham','Chapel Hill'],
 'United States:VA':['Arlington','Alexandria','Fairfax','Richmond','Virginia Beach'],
 'United States:MI':['Detroit','Ann Arbor','Grand Rapids'],
 'United States:OH':['Columbus','Cleveland','Cincinnati'],
 'United States:MD':['Baltimore','Bethesda','Rockville'],
 'United States:DC':['Washington'],
 // Canada
 'Canada:ON':['Toronto','Markham','Mississauga','Richmond Hill','Ottawa','Waterloo','Hamilton'],
 'Canada:BC':['Vancouver','Richmond','Burnaby','Surrey','Victoria','Coquitlam'],
 'Canada:QC':['Montreal','Quebec City','Laval'],
 'Canada:AB':['Calgary','Edmonton'],
 // Australia
 'Australia:NSW':['Sydney','Parramatta','Chatswood','Newcastle','Wollongong'],
 'Australia:VIC':['Melbourne','Box Hill','Clayton','Geelong'],
 'Australia:QLD':['Brisbane','Gold Coast','Sunnybank'],
 'Australia:WA':['Perth'],
 'Australia:SA':['Adelaide'],
 // China (bilingual [en, zh])
 'China:Shanghai':[['Pudong','浦东新区'],['Huangpu','黄浦区'],['Jing\'an','静安区'],['Xuhui','徐汇区'],['Changning','长宁区'],['Putuo','普陀区'],['Hongkou','虹口区'],['Yangpu','杨浦区'],['Minhang','闵行区'],['Baoshan','宝山区'],['Jiading','嘉定区'],['Songjiang','松江区'],['Qingpu','青浦区'],['Fengxian','奉贤区']],
 'China:Beijing':[['Chaoyang','朝阳区'],['Haidian','海淀区'],['Dongcheng','东城区'],['Xicheng','西城区'],['Fengtai','丰台区'],['Tongzhou','通州区'],['Changping','昌平区'],['Daxing','大兴区'],['Shunyi','顺义区'],['Shijingshan','石景山区']],
 'China:Guangdong':[['Shenzhen','深圳市'],['Guangzhou','广州市'],['Foshan','佛山市'],['Dongguan','东莞市'],['Zhuhai','珠海市'],['Huizhou','惠州市'],['Zhongshan','中山市'],['Shantou','汕头市']],
 'China:Zhejiang':[['Hangzhou','杭州市'],['Ningbo','宁波市'],['Wenzhou','温州市'],['Jiaxing','嘉兴市'],['Shaoxing','绍兴市'],['Jinhua','金华市'],['Taizhou','台州市']],
 'China:Jiangsu':[['Nanjing','南京市'],['Suzhou','苏州市'],['Wuxi','无锡市'],['Changzhou','常州市'],['Nantong','南通市'],['Xuzhou','徐州市'],['Yangzhou','扬州市']],
 'China:Sichuan':[['Chengdu','成都市'],['Mianyang','绵阳市'],['Deyang','德阳市'],['Yibin','宜宾市']],
 'China:Fujian':[['Fuzhou','福州市'],['Xiamen','厦门市'],['Quanzhou','泉州市'],['Zhangzhou','漳州市']],
 'China:Hubei':[['Wuhan','武汉市'],['Yichang','宜昌市'],['Xiangyang','襄阳市']],
 'China:Hunan':[['Changsha','长沙市'],['Zhuzhou','株洲市'],['Xiangtan','湘潭市']],
 'China:Shandong':[['Qingdao','青岛市'],['Jinan','济南市'],['Yantai','烟台市'],['Weifang','潍坊市']],
 'China:Tianjin':[['Heping','和平区'],['Nankai','南开区'],['Hexi','河西区'],['Binhai','滨海新区'],['Hedong','河东区']],
 'China:Chongqing':[['Yuzhong','渝中区'],['Jiangbei','江北区'],['Nan\'an','南岸区'],['Yubei','渝北区'],['Shapingba','沙坪坝区'],['Jiulongpo','九龙坡区']],
 'China:Shaanxi':[['Xi\'an','西安市'],['Xianyang','咸阳市']],
 'China:Henan':[['Zhengzhou','郑州市'],['Luoyang','洛阳市']],
 // UK
 'United Kingdom:Greater London':['London','Westminster','Camden','Kensington','Canary Wharf','Stratford'],
 'United Kingdom:Greater Manchester':['Manchester','Salford','Stockport'],
 'United Kingdom:West Midlands':['Birmingham','Coventry'],
 'United Kingdom:Scotland':['Edinburgh','Glasgow','Aberdeen'],
 // Japan
 'Japan:Tokyo':[['Shibuya','涩谷区 (Shibuya)'],['Shinjuku','新宿区 (Shinjuku)'],['Minato','港区 (Minato)'],['Chiyoda','千代田区 (Chiyoda)'],['Chuo','中央区 (Chuo)'],['Setagaya','世田谷区 (Setagaya)'],['Meguro','目黑区 (Meguro)'],['Shinagawa','品川区 (Shinagawa)']],
 'Japan:Osaka':[['Osaka','大阪市 (Osaka)'],['Sakai','堺市 (Sakai)'],['Suita','吹田市 (Suita)']],
 'Japan:Kanagawa':[['Yokohama','横滨市 (Yokohama)'],['Kawasaki','川崎市 (Kawasaki)'],['Kamakura','镰仓市 (Kamakura)']],
 'Japan:Kyoto':[['Kyoto','京都市 (Kyoto)'],['Uji','宇治市 (Uji)']],
 // Singapore
 'Singapore:Central':[['Orchard','乌节 (Orchard)'],['Marina Bay','滨海湾 (Marina Bay)'],['Bugis','武吉士 (Bugis)'],['Novena','诺维娜 (Novena)'],['Bishan','碧山 (Bishan)'],['Toa Payoh','大巴窑 (Toa Payoh)']],
 'Singapore:East':[['Tampines','淡滨尼 (Tampines)'],['Bedok','勿洛 (Bedok)'],['Pasir Ris','巴西立 (Pasir Ris)'],['Changi','樟宜 (Changi)']],
 'Singapore:West':[['Jurong East','裕廊东 (Jurong East)'],['Clementi','金文泰 (Clementi)'],['Bukit Batok','武吉巴督 (Bukit Batok)']],
 'Singapore:North':[['Woodlands','兀兰 (Woodlands)'],['Yishun','义顺 (Yishun)'],['Sembawang','三巴旺 (Sembawang)']],
 'Singapore:North-East':[['Sengkang','盛港 (Sengkang)'],['Punggol','榜鹅 (Punggol)'],['Serangoon','实龙岗 (Serangoon)']],
 // Hong Kong
 'Hong Kong:Hong Kong Island':[['Central','中环 (Central)'],['Wan Chai','湾仔 (Wan Chai)'],['Causeway Bay','铜锣湾 (Causeway Bay)'],['North Point','北角 (North Point)'],['Aberdeen','香港仔 (Aberdeen)']],
 'Hong Kong:Kowloon':[['Tsim Sha Tsui','尖沙咀 (Tsim Sha Tsui)'],['Mong Kok','旺角 (Mong Kok)'],['Kwun Tong','观塘 (Kwun Tong)'],['Kowloon Tong','九龙塘 (Kowloon Tong)']],
 'Hong Kong:New Territories':[['Sha Tin','沙田 (Sha Tin)'],['Tsuen Wan','荃湾 (Tsuen Wan)'],['Tuen Mun','屯门 (Tuen Mun)'],['Tseung Kwan O','将军澳 (Tseung Kwan O)'],['Yuen Long','元朗 (Yuen Long)']],
 // Taiwan
 'Taiwan:Taipei':[['Xinyi District','信义区 (Xinyi)'],['Da\'an District','大安区 (Da\'an)'],['Zhongshan District','中山区 (Zhongshan)'],['Songshan District','松山区 (Songshan)'],['Neihu District','内湖区 (Neihu)']],
 'Taiwan:New Taipei':[['Banqiao','板桥区 (Banqiao)'],['Xindian','新店区 (Xindian)'],['Zhonghe','中和区 (Zhonghe)'],['Sanchong','三重区 (Sanchong)']],
 'Taiwan:Taichung':[['Xitun','西屯区 (Xitun)'],['Nantun','南屯区 (Nantun)'],['Beitun','北屯区 (Beitun)']],
 'Taiwan:Kaohsiung':[['Zuoying','左营区 (Zuoying)'],['Gushan','鼓山区 (Gushan)'],['Lingya','苓雅区 (Lingya)']],
 // Germany & France
 'Germany:Berlin':['Berlin'],
 'Germany:Bavaria':['Munich','Nuremberg'],
 'Germany:Hamburg':['Hamburg'],
 'Germany:Hesse':['Frankfurt','Wiesbaden'],
 'France:Île-de-France':['Paris','Boulogne-Billancourt','Saint-Denis'],
 'France:Auvergne-Rhône-Alpes':['Lyon','Grenoble']
};

export const COUNTRY_CATALOG=[
 {value:'United States',en:'United States',zh:'美国 (United States)',aliases:'us usa america 美区 美国',states:US_STATES,hasCode:true,stateLabelEn:'State',stateLabelZh:'州',cityPhEn:'San Francisco',cityPhZh:'San Francisco',postalPh:'94105'},
 {value:'Canada',en:'Canada',zh:'加拿大 (Canada)',aliases:'ca canada 加拿大',states:CA_PROVINCES,hasCode:true,stateLabelEn:'Province',stateLabelZh:'省 / 领地',cityPhEn:'Toronto',cityPhZh:'Toronto',postalPh:'M5V 2T6'},
 {value:'United Kingdom',en:'United Kingdom',zh:'英国 (United Kingdom)',aliases:'uk gb britain england 英国',states:UK_REGIONS,hasCode:false,stateLabelEn:'Region / County',stateLabelZh:'地区 / 郡',cityPhEn:'London',cityPhZh:'London',postalPh:'SW1A 1AA'},
 {value:'Australia',en:'Australia',zh:'澳大利亚 (Australia)',aliases:'au aus australia 澳大利亚 澳洲',states:AU_STATES,hasCode:true,stateLabelEn:'State / Territory',stateLabelZh:'州 / 领地',cityPhEn:'Sydney',cityPhZh:'Sydney',postalPh:'2000'},
 {value:'Singapore',en:'Singapore',zh:'新加坡 (Singapore)',aliases:'sg singapore 新加坡',states:SG_REGIONS,hasCode:false,stateLabelEn:'Region',stateLabelZh:'区域',cityPhEn:'Orchard',cityPhZh:'乌节 (Orchard)',postalPh:'018956'},
 {value:'Japan',en:'Japan',zh:'日本 (Japan)',aliases:'jp japan 日本',states:JP_PREFECTURES,hasCode:false,stateLabelEn:'Prefecture',stateLabelZh:'都道府县',cityPhEn:'Shibuya',cityPhZh:'涩谷区 (Shibuya)',postalPh:'150-0001'},
 {value:'Germany',en:'Germany',zh:'德国 (Germany)',aliases:'de germany deutschland 德国',states:DE_STATES,hasCode:false,stateLabelEn:'State',stateLabelZh:'联邦州',cityPhEn:'Berlin',cityPhZh:'Berlin',postalPh:'10115'},
 {value:'France',en:'France',zh:'法国 (France)',aliases:'fr france 法国',states:FR_REGIONS,hasCode:false,stateLabelEn:'Region',stateLabelZh:'大区',cityPhEn:'Paris',cityPhZh:'Paris',postalPh:'75001'},
 {value:'China',en:'China (Mainland)',zh:'中国大陆 (China)',aliases:'cn china prc 中国 中国大陆 大陆',states:CN_PROVINCES,hasCode:false,stateLabelEn:'Province / Municipality',stateLabelZh:'省 / 直辖市',cityPhEn:'Pudong',cityPhZh:'浦东新区',postalPh:'200000'},
 {value:'Hong Kong',en:'Hong Kong SAR',zh:'中国香港 (Hong Kong)',aliases:'hk hongkong hong kong 香港 中国香港',states:HK_REGIONS,hasCode:false,stateLabelEn:'Region',stateLabelZh:'区域',cityPhEn:'Central',cityPhZh:'中环 (Central)',postalPh:''},
 {value:'Taiwan',en:'Taiwan',zh:'中国台湾 (Taiwan)',aliases:'tw taiwan 台湾 中国台湾',states:TW_REGIONS,hasCode:false,stateLabelEn:'County / City',stateLabelZh:'县 / 市',cityPhEn:'Xinyi District',cityPhZh:'信义区 (Xinyi)',postalPh:'100'},
 {value:'Other',en:'Other country / region',zh:'其他国家 / 地区',aliases:'other 其他',states:null,hasCode:false,stateLabelEn:'State / Province',stateLabelZh:'州 / 省',cityPhEn:'City',cityPhZh:'城市 / 区',postalPh:''}
];
export const COUNTRIES=COUNTRY_CATALOG.map(c=>c.value);
const countryMeta=value=>COUNTRY_CATALOG.find(c=>c.value===value)||COUNTRY_CATALOG[0];

function formatStateLabel(entry,meta,zh){
 if(!entry)return '';
 const [code,enName,zhName]=entry;
 if(meta?.hasCode)return code===enName?enName:`${code} — ${enName}`;
 return zh?(zhName||enName):enName;
}

function stateDisplayFor(country,stateCode,zh){
 if(!stateCode)return '';
 const meta=countryMeta(country);
 const found=meta.states?.find(([code])=>code===stateCode);
 return found?formatStateLabel(found,meta,zh):stateCode;
}

function cityPlaceholderFor(meta,zh){
 return zh?(meta.cityPhZh||meta.cityPhEn||'搜索或输入城市 / 区'):(meta.cityPhEn||'Search or type city');
}

/** Extract and validate delivery address fields from a shipping form element. */
export function parseCourierAddress(form){
 const raw=Object.fromEntries([...new FormData(form)].map(([key,value])=>[key,String(value).trim()]));
 const meta=countryMeta(raw.country||'United States');
 const country=meta.value;
 const stateVal=raw.state||raw.us_state||raw.state_other||'';
 const city=raw.region||'',streetLine=raw.street||'',apt=raw.apt||'';
 const regionParts=[city];
 if(stateVal&&!city.toLowerCase().includes(stateVal.toLowerCase()))regionParts.push(stateVal);
 if(country&&country!=='Other'&&!city.toLowerCase().includes(country.toLowerCase()))regionParts.push(country);
 const address={recipient:raw.recipient||'',phone:raw.phone||'',country,state:stateVal,city,apt,streetLine,region:regionParts.filter(Boolean).join(', '),street:apt?`${streetLine}, ${apt}`:streetLine,postal:raw.postal||''};
 const valid=['recipient','phone','region','street'].every(key=>address[key])&&Boolean(city&&streetLine)&&address.phone.length>=6;
 return {address,valid,setDefault:raw.is_default==='on'};
}

/** Sync country-dependent labels and placeholders (legacy helper kept for compatibility). */
export function syncAddressCountryFields(form,lang='en-US'){
 if(!form)return;
 const zh=lang==='zh-CN';
 const country=form.querySelector('[name="country"]')?.value||'United States';
 const meta=countryMeta(country);
 const stateLabel=form.querySelector('[data-state-label]');
 const cityInput=form.querySelector('input[name="region"]');
 const postalInput=form.querySelector('input[name="postal"]');
 if(stateLabel)stateLabel.textContent=zh?meta.stateLabelZh:meta.stateLabelEn;
 if(cityInput)cityInput.placeholder=cityPlaceholderFor(meta,zh);
 if(postalInput)postalInput.placeholder=meta.postalPh||(zh?'选填':'Optional');
}

/** Format a compact single-line summary string for a saved delivery address. */
export function addressSummaryLine(a){
 if(!a)return '';
 return [a.street,a.region,a.postal].filter(Boolean).join(', ');
}

/** Show or clear refined inline field-level errors beneath invalid inputs (no native browser bubbles). */
export function validateAddressForm(form,lang='en-US'){
 if(!form)return false;
 const zh=lang==='zh-CN',say=(en,cn)=>zh?cn:en;
 const {address}=parseCourierAddress(form);
 const checks=[
  ['recipient',!address.recipient?say('Enter recipient name','请填写收件人姓名'):''],
  ['phone',!address.phone?say('Enter phone number','请填写联系电话'):address.phone.length<6?say('Enter at least 6 digits','联系电话至少需要 6 位'):''],
  ['region',!address.city?say('Select or enter a city','请选择或输入城市 / 区'):''],
  ['street',!address.streetLine?say('Enter street address','请填写详细街道地址'):'']
 ];
 let firstInvalid=null;
 for(const [name,msg] of checks){
  const input=form.querySelector(`[name="${name}"]`);
  const errEl=form.querySelector(`[data-field-error="${name}"]`);
  const invalid=Boolean(msg);
  if(input){
   input.classList.toggle('is-invalid',invalid);
   input.setAttribute('aria-invalid',invalid?'true':'false');
   if(invalid&&!firstInvalid)firstInvalid=input;
  }
  if(errEl){
   errEl.textContent=msg;
   errEl.hidden=!invalid;
  }
 }
 if(firstInvalid)firstInvalid.focus({preventScroll:true});
 return !firstInvalid;
}

/** Clear inline validation error for a single named input. */
function clearFieldError(form,name){
 if(!form||!name)return;
 const input=form.querySelector(`[name="${name}"]`);
 const errEl=form.querySelector(`[data-field-error="${name}"]`);
 if(input){input.classList.remove('is-invalid');input.removeAttribute('aria-invalid');}
 if(errEl){errEl.textContent='';errEl.hidden=true;}
}

/** Render reusable shipping address form fields with searchable 3-level cascading comboboxes. */
export function courierAddressFieldsHtml(a={},lang='en-US',{showDefaultOption=false,isDefault=true}={}){
 const zh=lang==='zh-CN',say=(en,cn)=>zh?cn:en;
 const meta=countryMeta(COUNTRIES.includes(a.country)?a.country:'United States');
 const countryDisplay=zh?meta.zh:meta.en;
 const stateValue=a.state||(a.country?'':(meta.value==='United States'?'CA':''));
 const stateDisplay=stateDisplayFor(meta.value,stateValue,zh);
 const cityVal=a.city??a.region??'';
 const field=(name,label,autocomplete,{type='text',max=150,required=true,min=0,placeholder='',val}={})=>`<label>${label}<input name="${name}" type="${type}" autocomplete="shipping ${autocomplete}" maxlength="${max}" ${min?`minlength="${min}"`:''} ${placeholder?`placeholder="${esc(placeholder)}"`:''} ${required?'required':''} value="${esc(val??a[name]??'')}">${required?`<span class="v35-field-error" data-field-error="${name}" role="alert" hidden></span>`:''}</label>`;
 const caret='<span class="v35-combo-caret" aria-hidden="true"><svg width="14" height="14" viewBox="0 0 20 20" fill="none"><path d="M5.5 7.5L10 12l4.5-4.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></span>';
 return `<div class="address-pair">${field('recipient',say('Recipient (required)','收件人（必填）'),'name',{max:60})}${field('phone',say('Phone (required)','联系电话（必填）'),'tel',{type:'tel',max:24,min:6})}</div>
  <div class="v35-combo-field" data-combo="country">
   <label><span data-country-label>${say('Country / Region','国家 / 地区')}</span>
    <div class="v35-combo-input-wrap">
     <input type="hidden" name="country" value="${esc(meta.value)}">
     <input type="text" data-combo-input="country" role="combobox" aria-autocomplete="list" aria-expanded="false" autocomplete="off" placeholder="${say('Search country or region…','搜索国家 / 地区（如 美国、China、UK）')}" value="${esc(countryDisplay)}">
     ${caret}
    </div>
   </label>
   <ul class="v35-combo-list" role="listbox" data-combo-list="country" hidden></ul>
  </div>
  <div class="address-pair address-region-row">
   <div class="v35-combo-field" data-combo="state">
    <label><span data-state-label>${esc(zh?meta.stateLabelZh:meta.stateLabelEn)}</span>
     <div class="v35-combo-input-wrap">
      <input type="hidden" name="state" value="${esc(stateValue)}">
      <input type="text" data-combo-input="state" role="combobox" aria-autocomplete="list" aria-expanded="false" autocomplete="off" placeholder="${say('Search or type…','搜索或选择')}" value="${esc(stateDisplay)}">
      ${caret}
     </div>
    </label>
    <ul class="v35-combo-list" role="listbox" data-combo-list="state" hidden></ul>
   </div>
   <div class="v35-combo-field" data-combo="city">
    <label><span>${say('City / District (required)','城市 / 区（必填）')}</span>
     <div class="v35-combo-input-wrap">
      <input type="text" name="region" data-combo-input="city" role="combobox" aria-autocomplete="list" aria-expanded="false" autocomplete="shipping address-level2" maxlength="100" required placeholder="${esc(cityPlaceholderFor(meta,zh))}" value="${esc(cityVal)}">
      ${caret}
     </div>
     <span class="v35-field-error" data-field-error="region" role="alert" hidden></span>
    </label>
    <ul class="v35-combo-list" role="listbox" data-combo-list="city" hidden></ul>
   </div>
  </div>
  ${field('street',say('Street address (required)','街道地址（必填）'),'address-line1',{max:200,placeholder:say('Street number, road, building…','路名、门牌号、楼栋等详细地址'),val:a.streetLine??a.street??''})}
  <div class="address-apt-zip-row">${field('apt',say('Apt / Suite / Unit (optional)','公寓 / 单元（选填）'),'address-line2',{max:60,required:false,placeholder:say('Apt, suite, floor…','单元、楼层、室号'),val:a.apt??''})}${field('postal',say('ZIP / Postal code','邮政编码（选填）'),'postal-code',{max:20,required:false,placeholder:meta.postalPh||(zh?'选填':'Optional')})}</div>
  ${showDefaultOption?`<label class="v35-addr-default-check"><input type="checkbox" name="is_default" ${isDefault?'checked':''}><span>${say('Set as default delivery address','设为默认收货地址')}</span></label>`:''}`;
}

/** Mount interactive searchable 3-level cascading comboboxes (Country → State/Province → City/District). */
export function mountAddressCascader(form,{lang='en-US',onChange}={}){
 if(!form)return ()=>{};
 const zh=lang==='zh-CN',say=(en,cn)=>zh?cn:en;
 const countryHidden=form.querySelector('input[name="country"]');
 const countryInput=form.querySelector('[data-combo-input="country"]');
 const countryList=form.querySelector('[data-combo-list="country"]');
 const stateHidden=form.querySelector('input[name="state"]');
 const stateInput=form.querySelector('[data-combo-input="state"]');
 const stateList=form.querySelector('[data-combo-list="state"]');
 const stateLabel=form.querySelector('[data-state-label]');
 const cityInput=form.querySelector('[data-combo-input="city"]');
 const cityList=form.querySelector('[data-combo-list="city"]');
 const postalInput=form.querySelector('input[name="postal"]');
 if(!countryHidden||!countryInput||!stateHidden||!stateInput||!cityInput)return ()=>{};

 const combos={
  country:{
   input:countryInput,list:countryList,open:false,activeIdx:-1,items:[],
   getOptions(){
    return COUNTRY_CATALOG.map(c=>({value:c.value,label:zh?c.zh:c.en,search:`${c.value} ${c.en} ${c.zh} ${c.aliases||''}`.toLowerCase()}));
   },
   getSelectedValue:()=>countryHidden.value,
   select(opt){
    const changed=countryHidden.value!==opt.value;
    countryHidden.value=opt.value;
    countryInput.value=opt.label;
    closeCombo('country');
    if(changed){
     stateHidden.value='';
     stateInput.value='';
     cityInput.value='';
     syncMetaUI();
     onChange?.();
    }
   },
   onBlur(){
    const q=countryInput.value.trim().toLowerCase();
    const exact=this.getOptions().find(o=>o.label.toLowerCase()===q||o.value.toLowerCase()===q);
    if(exact)this.select(exact);
    else{
     const cur=countryMeta(countryHidden.value);
     countryInput.value=zh?cur.zh:cur.en;
    }
   }
  },
  state:{
   input:stateInput,list:stateList,open:false,activeIdx:-1,items:[],
   getOptions(){
    const meta=countryMeta(countryHidden.value);
    if(!meta.states)return [];
    return meta.states.map(entry=>{
     const [code,enName,zhName,extra]=entry;
     const usAlias=meta.value==='United States'?(US_STATE_ZH_ALIASES[code]||''):'';
     return {
      value:code,
      label:formatStateLabel(entry,meta,zh),
      search:`${code} ${enName} ${zhName||''} ${extra||''} ${usAlias}`.toLowerCase()
     };
    });
   },
   getSelectedValue:()=>stateHidden.value,
   select(opt){
    const changed=stateHidden.value!==opt.value;
    stateHidden.value=opt.value;
    stateInput.value=opt.label;
    closeCombo('state');
    if(changed){
     cityInput.value='';
     onChange?.();
    }
   },
   onBlur(){
    const raw=stateInput.value.trim();
    if(!raw){
     if(stateHidden.value){stateHidden.value='';onChange?.();}
     return;
    }
    const q=raw.toLowerCase();
    const exact=this.getOptions().find(o=>o.label.toLowerCase()===q||o.value.toLowerCase()===q);
    if(exact){this.select(exact);}
    else if(stateHidden.value!==raw){
     stateHidden.value=raw;
     onChange?.();
    }
   }
  },
  city:{
   input:cityInput,list:cityList,open:false,activeIdx:-1,items:[],
   getOptions(){
    const key=`${countryHidden.value}:${stateHidden.value}`;
    const list=CITIES_BY_REGION[key]||[];
    return list.map(entry=>{
     if(Array.isArray(entry)){
      const [enName,zhName]=entry;
      const val=zh?zhName:enName;
      return {value:val,label:val,search:`${enName} ${zhName}`.toLowerCase()};
     }
     return {value:entry,label:entry,search:entry.toLowerCase()};
    });
   },
   getSelectedValue:()=>cityInput.value.trim(),
   select(opt){
    cityInput.value=opt.value;
    clearFieldError(form,'region');
    closeCombo('city');
    onChange?.();
   },
   onBlur(){}
  }
 };

 function syncMetaUI(){
  const meta=countryMeta(countryHidden.value);
  if(stateLabel)stateLabel.textContent=zh?meta.stateLabelZh:meta.stateLabelEn;
  stateInput.placeholder=meta.states?say(`Search ${meta.stateLabelEn.toLowerCase()}…`,`搜索或选择${meta.stateLabelZh}`):say('Optional','选填');
  cityInput.placeholder=cityPlaceholderFor(meta,zh);
  if(postalInput)postalInput.placeholder=meta.postalPh||say('Optional','选填');
 }

 function closeCombo(name){
  const c=combos[name];
  if(!c)return;
  c.open=false;c.activeIdx=-1;
  c.list.hidden=true;
  c.input.setAttribute('aria-expanded','false');
 }

 function closeAll(except=''){
  for(const k of Object.keys(combos))if(k!==except)closeCombo(k);
 }

 function renderList(name,filterQuery=''){
  const c=combos[name];
  const all=c.getOptions();
  const q=filterQuery.trim().toLowerCase();
  const filtered=q?all.filter(o=>o.search.includes(q)||o.label.toLowerCase().includes(q)):all;
  c.items=filtered;
  const selectedVal=c.getSelectedValue();
  if(!filtered.length){
   if(name==='country'){
    c.list.innerHTML=`<li class="v35-combo-empty">${say('No matching country','未找到匹配的国家 / 地区')}</li>`;
   }else if(name==='city'&&!all.length){
    c.list.innerHTML=`<li class="v35-combo-empty">${stateHidden.value?say('Type your city or district directly','请直接输入城市或区名'):say('Select state/province first, or type directly','可先选州/省联动，或直接输入城市')}</li>`;
   }else{
    c.list.innerHTML=`<li class="v35-combo-empty">${say(`Use "${filterQuery.trim()}" directly`,`直接使用 “${filterQuery.trim()}”`)}</li>`;
   }
   c.activeIdx=-1;
  }else{
   c.activeIdx=q?0:Math.max(0,filtered.findIndex(o=>o.value===selectedVal));
   c.list.innerHTML=filtered.map((o,i)=>`<li class="v35-combo-option ${o.value===selectedVal?'is-selected':''} ${i===c.activeIdx?'is-active':''}" role="option" aria-selected="${o.value===selectedVal}" data-combo-opt="${i}">${esc(o.label)}</li>`).join('');
  }
  c.open=true;
  c.list.hidden=false;
  c.input.setAttribute('aria-expanded','true');
  const activeEl=c.list.querySelector('.is-active');
  activeEl?.scrollIntoView?.({block:'nearest'});
 }

 function moveActive(name,delta){
  const c=combos[name];
  if(!c.open){renderList(name,'');return;}
  if(!c.items.length)return;
  c.activeIdx=(c.activeIdx+delta+c.items.length)%c.items.length;
  c.list.querySelectorAll('[data-combo-opt]').forEach((el,i)=>el.classList.toggle('is-active',i===c.activeIdx));
  c.list.querySelector('.is-active')?.scrollIntoView?.({block:'nearest'});
 }

 const listeners=[];
 const bind=(el,ev,fn)=>{el.addEventListener(ev,fn);listeners.push([el,ev,fn]);};

  let listPointerDown=false;
  for(const name of Object.keys(combos)){
  const c=combos[name];
  const pickOption=e=>{
   const opt=e.target.closest('[data-combo-opt]');
   if(!opt||!c.open)return false;
   const idx=Number(opt.dataset.comboOpt);
   if(Number.isFinite(idx)&&c.items[idx]){c.select(c.items[idx]);return true;}
   return false;
  };
  bind(c.input,'focus',()=>{
   closeAll(name);
   renderList(name,'');
   if(name!=='city')c.input.select?.();
  });
  bind(c.input,'click',()=>{
   if(!c.open){closeAll(name);renderList(name,'');}
  });
  bind(c.input,'input',()=>{
   renderList(name,c.input.value);
   if(name==='city')onChange?.();
  });
  bind(c.input,'keydown',e=>{
   if(e.key==='ArrowDown'){e.preventDefault();moveActive(name,1);}
   else if(e.key==='ArrowUp'){e.preventDefault();moveActive(name,-1);}
   else if(e.key==='Enter'&&c.open&&c.items.length&&c.activeIdx>=0){
    e.preventDefault();e.stopPropagation();
    c.select(c.items[c.activeIdx]);
   }else if(e.key==='Escape'&&c.open){
    e.preventDefault();e.stopPropagation();
    closeCombo(name);
   }
  });
  bind(c.input,'blur',()=>{
   setTimeout(()=>{
    if(listPointerDown){listPointerDown=false;return;}
    if(!c.open)return;
    closeCombo(name);
    c.onBlur();
   },180);
  });
  bind(c.list,'mousedown',e=>{
   listPointerDown=true;
   e.preventDefault();
   pickOption(e);
  });
  bind(c.list,'click',e=>{
   listPointerDown=false;
   pickOption(e);
  });
 }

 const onFormInput=e=>{
  if(e.target?.name)clearFieldError(form,e.target.name);
 };
 bind(form,'input',onFormInput);
 const onDocDown=e=>{
  if(!e.target.closest?.('.v35-combo-field'))closeAll();
 };
 document.addEventListener('mousedown',onDocDown);
 syncMetaUI();

 return ()=>{
  document.removeEventListener('mousedown',onDocDown);
  for(const [el,ev,fn] of listeners)el.removeEventListener(ev,fn);
 };
}

function normalizeRecord(raw){
 if(!raw||typeof raw!=='object')return null;
 const recipient=String(raw.recipient||'').trim(),phone=String(raw.phone||'').trim(),street=String(raw.street||'').trim(),region=String(raw.region||'').trim();
 if(!recipient||!phone||!street||!region||phone.length<6)return null;
 return {
  id:String(raw.id||''),
  recipient:recipient.slice(0,60),
  phone:phone.slice(0,24),
  country:String(raw.country||'United States').slice(0,80),
  state:String(raw.state||'').slice(0,80),
  city:String(raw.city||region).slice(0,100),
  streetLine:String(raw.streetLine||street).slice(0,200),
  apt:String(raw.apt||'').slice(0,60),
  region:region.slice(0,220),
  street:street.slice(0,260),
  postal:String(raw.postal||'').slice(0,20),
  isDefault:Boolean(raw.isDefault),
  updatedAt:Number.isFinite(raw.updatedAt)?raw.updatedAt:0
 };
}

/** Create per-account private storage manager for saved shipping addresses. */
export function createAddressBook(workspace,{now=Date.now,id=()=>crypto.randomUUID(),max=20}={}){
 const KEY='saved-addresses-v1';
 const sortRows=rows=>[...rows].sort((a,b)=>(b.isDefault?1:0)-(a.isDefault?1:0)||b.updatedAt-a.updatedAt);
 const sanitize=rows=>{
  if(!Array.isArray(rows))return [];
  const valid=[];const seen=new Set();
  for(const row of rows){
   const n=normalizeRecord(row);
   if(!n)continue;
   if(!n.id)n.id='addr-'+id();
   if(seen.has(n.id))continue;
   seen.add(n.id);valid.push(n);
  }
  if(valid.length&&!valid.some(r=>r.isDefault))valid[0].isDefault=true;
  return sortRows(valid).slice(0,max);
 };
 return {
  async list(){
   const rows=await workspace.read(KEY)||[];
   return sanitize(rows);
  },
  async save(input,{setDefault=false,editId=''}={}){
   const candidate=normalizeRecord({...input,id:editId||input?.id||('addr-'+id()),updatedAt:now(),isDefault:Boolean(setDefault||input?.isDefault)});
   if(!candidate)throw Error('Complete your delivery address before saving.');
   let savedRecord=candidate;
   await workspace.update(KEY,existing=>{
    const current=sanitize(existing);
    const matched=editId?current.find(r=>r.id===editId):current.find(r=>r.recipient===candidate.recipient&&r.phone===candidate.phone&&r.street===candidate.street&&r.region===candidate.region);
    const makeDefault=Boolean(setDefault||current.length===0||(matched?.isDefault&&setDefault!==false));
    const record={...candidate,id:matched?matched.id:candidate.id,isDefault:makeDefault,updatedAt:now()};
    savedRecord=record;
    const next=current.filter(r=>r.id!==record.id).map(r=>makeDefault?{...r,isDefault:false}:r);
    return sortRows([record,...next]).slice(0,max);
   },[]);
   return savedRecord;
  },
  async setDefault(targetId){
   let nextRows=[];
   await workspace.update(KEY,existing=>{
    const current=sanitize(existing);
    if(!current.some(r=>r.id===targetId)){nextRows=current;return current;}
    nextRows=sortRows(current.map(r=>({...r,isDefault:r.id===targetId})));
    return nextRows;
   },[]);
   return nextRows;
  },
  async remove(targetId){
   let nextRows=[];
   await workspace.update(KEY,existing=>{
    const current=sanitize(existing).filter(r=>r.id!==targetId);
    if(current.length&&!current.some(r=>r.isDefault))current[0].isDefault=true;
    nextRows=sortRows(current);
    return nextRows;
   },[]);
   return nextRows;
  }
 };
}

/** Open the personal multi-address selection and editing dialog. */
export function openAddressPicker({addresses=[],selectedId='',lang='en-US',initialMode='list',fromAccount=false,onSelect,onSave,onDelete,onSetDefault,onClose}={}){
 const zh=lang==='zh-CN',say=(en,cn)=>zh?cn:en;
 const dialog=document.createElement('dialog'),opener=document.activeElement;
 dialog.className='v35-station-picker v35-address-picker';
 dialog.setAttribute('aria-labelledby','address-picker-title');
 let list=Array.isArray(addresses)?[...addresses]:[];
 let activeId=selectedId||(list.find(a=>a.isDefault)||list[0])?.id||'';
 let mode=(initialMode==='form'||!list.length)?'form':'list';
 let editTargetId='';
 let busy=false,errorMsg='';
 let closed=false;
 let cleanupCascader=()=>{};

 const render=()=>{
  if(closed)return;
  cleanupCascader();
  cleanupCascader=()=>{};
  const editItem=editTargetId?list.find(a=>a.id===editTargetId):null;
  const title=mode==='form'?(editItem?say('Edit delivery address','编辑收货地址'):say('Add delivery address','新增收货地址')):say('Choose delivery address','选择收货地址');
  const eyebrow=say('DELIVERY ADDRESSES','我的收货地址');
  const body=mode==='form'
   ? `<form id="address-book-modal-form" class="checkout-address v35-addr-modal-form" novalidate>
       ${courierAddressFieldsHtml(editItem||{},lang,{showDefaultOption:false})}
       <p class="error" data-addr-form-error role="alert" ${errorMsg?'':'hidden'}>${esc(errorMsg)}</p>
       <div class="v35-addr-modal-foot">
        <label class="v35-addr-default-check"><input type="checkbox" name="is_default" ${(editItem?editItem.isDefault:(!list.length))?'checked':''}><span>${say('Set as default delivery address','设为默认收货地址')}</span></label>
        <div class="v35-addr-modal-actions">
         ${list.length?`<button type="button" class="button secondary" data-addr-action="back" ${busy?'disabled':''}>← ${say('Back to list','返回地址列表')}</button>`:''}
         <button type="submit" class="button primary" ${busy?'disabled':''}>${fromAccount?say('Save address','保存收货地址'):say('Save & use address','保存并使用该地址')}</button>
        </div>
       </div>
      </form>`
   : `${errorMsg?`<p class="error" role="alert">${esc(errorMsg)}</p>`:''}
      <ul class="pickup-station-list v35-address-list">
       ${list.map(a=>`<li class="pickup-station-row v35-address-item ${a.id===activeId?'is-active':''}" data-addr-id="${esc(a.id)}">
        <div class="v35-addr-item-head">
         <div class="v35-addr-item-who"><strong>${esc(a.recipient)}</strong><span>${esc(a.phone)}</span>${a.isDefault?`<span class="v35-addr-badge">${say('Default','默认')}</span>`:''}</div>
         <button type="button" class="button ${a.id===activeId?'primary':'secondary'} v35-addr-use-btn" data-addr-action="pick" data-addr-id="${esc(a.id)}" ${busy?'disabled':''}>${a.id===activeId?say('Selected','已选'):say('Use','选择')}</button>
        </div>
        <p class="pickup-row-address">${esc(addressSummaryLine(a))}</p>
        <div class="v35-addr-item-ops">
         ${a.isDefault?'':`<button type="button" class="text-button" data-addr-action="default" data-addr-id="${esc(a.id)}" ${busy?'disabled':''}>${say('Set as default','设为默认')}</button>`}
         <button type="button" class="text-button" data-addr-action="edit" data-addr-id="${esc(a.id)}" ${busy?'disabled':''}>${say('Edit','编辑')}</button>
         <button type="button" class="text-button is-danger" data-addr-action="delete" data-addr-id="${esc(a.id)}" ${busy?'disabled':''}>${say('Delete','删除')}</button>
        </div>
       </li>`).join('')}
      </ul>
      <div class="v35-addr-list-foot"><button type="button" class="button primary full" data-addr-action="new" ${busy?'disabled':''}>＋ ${say('Add new address','新增收货地址')}</button></div>`;
  dialog.innerHTML=`<header><div><p>${eyebrow}</p><h2 id="address-picker-title">${title}</h2></div><button type="button" data-close aria-label="${say('Close','关闭')}">×</button></header><div class="station-picker-content v35-addr-modal-body">${body}</div>`;
  dialog.querySelector('[data-close]').onclick=close;
  const form=dialog.querySelector('#address-book-modal-form');
  if(form)cleanupCascader=mountAddressCascader(form,{lang});
 };

 const close=()=>{
  if(closed)return;
  closed=true;cleanupCascader();window.removeEventListener('hashchange',close);
  dialog.close();dialog.remove();document.body.classList.remove('station-picker-open');
  onClose?.();if(opener?.isConnected)opener.focus({preventScroll:true});
 };

 dialog.addEventListener('keydown',event=>event.stopPropagation());
 dialog.addEventListener('cancel',event=>{event.preventDefault();close();});
 dialog.addEventListener('close',close);
 dialog.addEventListener('click',async event=>{
  if(event.target===dialog){const r=dialog.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)close();return;}
  const btn=event.target.closest('[data-addr-action]');
  if(!btn||busy)return;
  const act=btn.dataset.addrAction,id=btn.dataset.addrId||'';
  errorMsg='';
  if(act==='new'){editTargetId='';mode='form';render();dialog.querySelector('input[name="recipient"]')?.focus({preventScroll:true});return;}
  if(act==='edit'){editTargetId=id;mode='form';render();dialog.querySelector('input[name="recipient"]')?.focus({preventScroll:true});return;}
  if(act==='back'){editTargetId='';mode='list';render();return;}
  if(act==='pick'){
   const picked=list.find(a=>a.id===id);if(!picked)return;
   activeId=picked.id;await onSelect?.(picked);close();return;
  }
  if(act==='default'&&id){
   busy=true;render();
   try{list=await onSetDefault(id);}catch(err){errorMsg=err.message||'Could not update default address.';}
   finally{busy=false;render();}
   return;
  }
  if(act==='delete'&&id){
   busy=true;render();
   try{
    list=await onDelete(id);
    if(activeId===id)activeId=(list.find(a=>a.isDefault)||list[0])?.id||'';
    if(!list.length)mode='form';
   }catch(err){errorMsg=err.message||'Could not delete address.';}
   finally{busy=false;render();}
  }
 });
 dialog.addEventListener('submit',async event=>{
  if(event.target.id!=='address-book-modal-form'||busy)return;
  event.preventDefault();errorMsg='';
  const form=event.target,{address,valid,setDefault}=parseCourierAddress(form);
  const errEl=form.querySelector('[data-addr-form-error]');
  if(errEl){errEl.textContent='';errEl.hidden=true;}
  if(!validateAddressForm(form,lang)||!valid)return;
  busy=true;render();
  try{
   const saved=await onSave?.(address,{setDefault,editId:editTargetId});
   close();
   if(saved)await onSelect?.(saved);
  }catch(err){
   errorMsg=err.message||say('Address could not be saved.','收货地址保存失败，请重试。');
   busy=false;render();
  }
 });

 window.addEventListener('hashchange',close);
 document.body.append(dialog);document.body.classList.add('station-picker-open');
 render();dialog.showModal();
 return {close,refresh:(next)=>{list=[...next];render();}};
}
