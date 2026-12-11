import {esc} from './art.js';

export const US_STATES=[
 ['AL','Alabama','阿拉巴马州'],['AK','Alaska','阿拉斯加州'],['AZ','Arizona','亚利桑那州'],['AR','Arkansas','阿肯色州'],
 ['CA','California','加利福尼亚州'],['CO','Colorado','科罗拉多州'],['CT','Connecticut','康涅狄格州'],['DE','Delaware','特拉华州'],
 ['DC','District of Columbia','华盛顿特区'],['FL','Florida','佛罗里达州'],['GA','Georgia','佐治亚州'],['HI','Hawaii','夏威夷州'],
 ['ID','Idaho','爱达荷州'],['IL','Illinois','伊利诺伊州'],['IN','Indiana','印第安纳州'],['IA','Iowa','艾奥瓦州'],
 ['KS','Kansas','堪萨斯州'],['KY','Kentucky','肯塔基州'],['LA','Louisiana','路易斯安那州'],['ME','Maine','缅因州'],
 ['MD','Maryland','马里兰州'],['MA','Massachusetts','马萨诸塞州'],['MI','Michigan','密歇根州'],['MN','Minnesota','明尼苏达州'],
 ['MS','Mississippi','密西西比州'],['MO','Missouri','密苏里州'],['MT','Montana','蒙大拿州'],['NE','Nebraska','内布拉斯加州'],
 ['NV','Nevada','内华达州'],['NH','New Hampshire','新罕布什尔州'],['NJ','New Jersey','新泽西州'],['NM','New Mexico','新墨西哥州'],
 ['NY','New York','纽约州'],['NC','North Carolina','北卡罗来纳州'],['ND','North Dakota','北达科他州'],['OH','Ohio','俄亥俄州'],
 ['OK','Oklahoma','俄克拉荷马州'],['OR','Oregon','俄勒冈州'],['PA','Pennsylvania','宾夕法尼亚州'],['RI','Rhode Island','罗德岛州'],
 ['SC','South Carolina','南卡罗来纳州'],['SD','South Dakota','南达科他州'],['TN','Tennessee','田纳西州'],['TX','Texas','德克萨斯州'],
 ['UT','Utah','犹他州'],['VT','Vermont','佛蒙特州'],['VA','Virginia','弗吉尼亚州'],['WA','Washington','华盛顿州'],
 ['WV','West Virginia','西弗吉尼亚州'],['WI','Wisconsin','威斯康星州'],['WY','Wyoming','怀俄明州']
];
const US_STATE_CODES=new Set(US_STATES.map(([code])=>code));
const US_ZIP_RE=/^\d{5}(?:-\d{4})?$/;
const US_STATE_ZH_ALIASES={CA:'加州 加利福尼亚 洛杉矶 旧金山',NY:'纽约 纽约州',TX:'德州 德克萨斯 休斯顿 达拉斯',FL:'佛州 佛罗里达 迈阿密',WA:'华盛顿州 西雅图',IL:'伊利诺伊 芝加哥',MA:'麻省 马萨诸塞 波士顿',NJ:'新泽西',GA:'佐治亚 亚特兰大',NV:'内华达 拉斯维加斯',CO:'科罗拉多 丹佛',PA:'宾夕法尼亚 宾州 费城',AZ:'亚利桑那 凤凰城',OR:'俄勒冈 波特兰',NC:'北卡',SC:'南卡',VA:'弗吉尼亚',MI:'密歇根 底特律',OH:'俄亥俄',MD:'马里兰',DC:'华盛顿特区 华盛顿'};
const US_STATE_EXACT_ALIASES={
 '加州':'CA','加利福尼亚':'CA','纽约':'NY','德州':'TX','德克萨斯':'TX','得克萨斯':'TX','得克萨斯州':'TX',
 '佛州':'FL','佛罗里达':'FL','华州':'WA','华盛顿特区':'DC','哥伦比亚特区':'DC','washingtondc':'DC','washingtond.c.':'DC',
 '伊利诺':'IL','伊利诺伊':'IL','伊利诺州':'IL','麻省':'MA','麻州':'MA','马萨诸塞':'MA','新泽西':'NJ',
 '佐治亚':'GA','乔治亚':'GA','乔治亚州':'GA','内华达':'NV','科罗拉多':'CO','宾州':'PA','宾夕法尼亚':'PA',
 '亚利桑那':'AZ','俄勒冈':'OR','北卡':'NC','北卡罗来纳':'NC','南卡':'SC','南卡罗来纳':'SC',
 '弗吉尼亚':'VA','维吉尼亚':'VA','密歇根':'MI','密执安':'MI','俄亥俄':'OH','马里兰':'MD',
 '印第安纳':'IN','田纳西':'TN','密苏里':'MO','康涅狄格':'CT','康州':'CT','威斯康星':'WI','威斯康辛':'WI',
 '明尼苏达':'MN','明州':'MN','路易斯安那':'LA','阿拉巴马':'AL','肯塔基':'KY','犹他':'UT',
 '夏威夷':'HI','阿拉斯加':'AK','新墨西哥':'NM','密西西比':'MS','阿肯色':'AR','艾奥瓦':'IA','爱荷华':'IA',
 '堪萨斯':'KS','内布拉斯加':'NE','俄克拉荷马':'OK','爱达荷':'ID','新罕布什尔':'NH','缅因':'ME',
 '罗德岛':'RI','蒙大拿':'MT','特拉华':'DE','南达科他':'SD','北达科他':'ND','佛蒙特':'VT','西弗吉尼亚':'WV','怀俄明':'WY'
};

function toAsciiPunct(value){
 return String(value||'').replace(/[\uFF10-\uFF19]/g,ch=>String.fromCharCode(ch.charCodeAt(0)-0xFEE0))
  .replace(/\uFF0B/g,'+').replace(/[\uFF0D\u2010-\u2014]/g,'-');
}
function normalizeZipInput(value){
 const ascii=toAsciiPunct(value).trim();
 const match=ascii.match(/^(\d{5})\s*-\s*(\d{4})$/);
 return match?`${match[1]}-${match[2]}`:ascii;
}
function countDigits(value){
 return String(value||'').replace(/\D/g,'').length;
}
function hasRegionToken(text,token){
 if(!text||!token)return false;
 const escaped=token.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
 return new RegExp(`(?:^|[\\s,/·()-])${escaped}(?:$|[\\s,/·()-])`,'i').test(text);
}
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
 // United States ([en, zh] pairs: zh mode shows "中文 (English)", en mode shows pure English, submitted value stays English for USPS/UPS)
 'United States:CA':[['Los Angeles','洛杉矶'],['San Francisco','旧金山'],['San Diego','圣迭戈'],['San Jose','圣何塞'],['Irvine','尔湾'],['Pasadena','帕萨迪纳'],['Santa Monica','圣莫尼卡'],['Oakland','奥克兰'],['Sacramento','萨克拉门托'],['Palo Alto','帕洛阿尔托'],['Beverly Hills','比佛利山庄'],['Long Beach','长滩'],['Anaheim','阿纳海姆'],['Sunnyvale','桑尼维尔'],['Cupertino','库比蒂诺']],
 'United States:NY':[['New York','纽约'],['Brooklyn','布鲁克林'],['Queens','皇后区'],['Manhattan','曼哈顿'],['Flushing','法拉盛'],['Bronx','布朗克斯'],['Buffalo','布法罗'],['Rochester','罗切斯特'],['Albany','奥尔巴尼'],['Yonkers','扬克斯'],['Syracuse','锡拉丘兹']],
 'United States:TX':[['Houston','休斯顿'],['Dallas','达拉斯'],['Austin','奥斯汀'],['San Antonio','圣安东尼奥'],['Fort Worth','沃思堡'],['Plano','普莱诺'],['Arlington','阿灵顿'],['El Paso','埃尔帕索']],
 'United States:FL':[['Miami','迈阿密'],['Orlando','奥兰多'],['Tampa','坦帕'],['Jacksonville','杰克逊维尔'],['Fort Lauderdale','劳德代尔堡'],['St. Petersburg','圣彼得堡'],['Boca Raton','博卡拉顿']],
 'United States:WA':[['Seattle','西雅图'],['Bellevue','贝尔维尤'],['Redmond','雷德蒙德'],['Tacoma','塔科马'],['Kirkland','柯克兰'],['Spokane','斯波坎'],['Vancouver','温哥华']],
 'United States:IL':[['Chicago','芝加哥'],['Naperville','内珀维尔'],['Evanston','埃文斯顿'],['Schaumburg','绍姆堡'],['Aurora','奥罗拉']],
 'United States:MA':[['Boston','波士顿'],['Cambridge','剑桥'],['Somerville','萨默维尔'],['Newton','牛顿'],['Quincy','昆西'],['Worcester','伍斯特']],
 'United States:NJ':[['Jersey City','泽西市'],['Hoboken','霍博肯'],['Newark','纽瓦克'],['Edison','爱迪生'],['Princeton','普林斯顿'],['Fort Lee','福特李']],
 'United States:GA':[['Atlanta','亚特兰大'],['Alpharetta','阿尔法雷塔'],['Duluth','德卢斯'],['Marietta','玛丽埃塔'],['Savannah','萨凡纳']],
 'United States:NV':[['Las Vegas','拉斯维加斯'],['Henderson','亨德森'],['Reno','里诺']],
 'United States:CO':[['Denver','丹佛'],['Boulder','博尔德'],['Colorado Springs','科罗拉多斯普林斯'],['Aurora','奥罗拉']],
 'United States:PA':[['Philadelphia','费城'],['Pittsburgh','匹兹堡'],['Allentown','阿伦敦']],
 'United States:AZ':[['Phoenix','凤凰城'],['Scottsdale','斯科茨代尔'],['Tempe','坦佩'],['Tucson','图森'],['Mesa','梅萨']],
 'United States:OR':[['Portland','波特兰'],['Beaverton','比弗顿'],['Eugene','尤金'],['Salem','塞勒姆']],
 'United States:NC':[['Charlotte','夏洛特'],['Raleigh','罗利'],['Durham','达勒姆'],['Chapel Hill','教堂山']],
 'United States:VA':[['Arlington','阿灵顿'],['Alexandria','亚历山德里亚'],['Fairfax','费尔法克斯'],['Richmond','里士满'],['Virginia Beach','弗吉尼亚海滩']],
 'United States:MI':[['Detroit','底特律'],['Ann Arbor','安娜堡'],['Grand Rapids','大急流城']],
 'United States:OH':[['Columbus','哥伦布'],['Cleveland','克利夫兰'],['Cincinnati','辛辛那提']],
 'United States:MD':[['Baltimore','巴尔的摩'],['Bethesda','贝塞斯达'],['Rockville','罗克维尔'],['Silver Spring','银泉'],['Annapolis','安纳波利斯']],
 'United States:DC':[['Washington','华盛顿']],
 'United States:AL':[['Birmingham','伯明翰'],['Montgomery','蒙哥马利'],['Huntsville','亨茨维尔'],['Mobile','莫比尔']],
 'United States:AK':[['Anchorage','安克雷奇'],['Fairbanks','费尔班克斯'],['Juneau','朱诺']],
 'United States:AR':[['Little Rock','小石城'],['Fayetteville','费耶特维尔'],['Fort Smith','史密斯堡']],
 'United States:CT':[['Stamford','斯坦福德'],['New Haven','纽黑文'],['Hartford','哈特福德'],['Bridgeport','布里奇波特'],['Greenwich','格林威治']],
 'United States:DE':[['Wilmington','威尔明顿'],['Dover','多佛'],['Newark','纽瓦克']],
 'United States:HI':[['Honolulu','檀香山'],['Hilo','希洛'],['Kailua','凯卢阿'],['Maui','毛伊岛']],
 'United States:ID':[['Boise','博伊西'],['Meridian','默里迪恩'],['Nampa','楠帕'],['Idaho Falls','爱达荷福尔斯']],
 'United States:IN':[['Indianapolis','印第安纳波利斯'],['Fort Wayne','韦恩堡'],['Bloomington','布卢明顿'],['Carmel','卡梅尔']],
 'United States:IA':[['Des Moines','得梅因'],['Cedar Rapids','锡达拉皮兹'],['Iowa City','艾奥瓦城'],['Davenport','达文波特']],
 'United States:KS':[['Wichita','威奇托'],['Overland Park','奥弗兰帕克'],['Kansas City','堪萨斯城'],['Lawrence','劳伦斯']],
 'United States:KY':[['Louisville','路易斯维尔'],['Lexington','列克星敦'],['Bowling Green','鲍灵格林']],
 'United States:LA':[['New Orleans','新奥尔良'],['Baton Rouge','巴吞鲁日'],['Shreveport','什里夫波特'],['Lafayette','拉斐特']],
 'United States:ME':[['Portland','波特兰'],['Bangor','班戈'],['Lewiston','刘易斯顿']],
 'United States:MN':[['Minneapolis','明尼阿波利斯'],['St. Paul','圣保罗'],['Rochester','罗切斯特'],['Bloomington','布卢明顿']],
 'United States:MS':[['Jackson','杰克逊'],['Gulfport','格尔夫波特'],['Biloxi','比洛克西']],
 'United States:MO':[['St. Louis','圣路易斯'],['Kansas City','堪萨斯城'],['Springfield','斯普林菲尔德'],['Columbia','哥伦比亚']],
 'United States:MT':[['Billings','比林斯'],['Missoula','米苏拉'],['Bozeman','博兹曼']],
 'United States:NE':[['Omaha','奥马哈'],['Lincoln','林肯'],['Bellevue','贝尔维尤']],
 'United States:NH':[['Manchester','曼彻斯特'],['Nashua','纳舒厄'],['Concord','康科德'],['Portsmouth','朴茨茅斯']],
 'United States:NM':[['Albuquerque','阿尔伯克基'],['Santa Fe','圣菲'],['Las Cruces','拉斯克鲁塞斯']],
 'United States:ND':[['Fargo','法戈'],['Bismarck','俾斯麦'],['Grand Forks','大福克斯']],
 'United States:OK':[['Oklahoma City','俄克拉荷马城'],['Tulsa','塔尔萨'],['Norman','诺曼']],
 'United States:RI':[['Providence','普罗维登斯'],['Warwick','沃里克'],['Newport','纽波特']],
 'United States:SC':[['Charleston','查尔斯顿'],['Columbia','哥伦比亚'],['Greenville','格林维尔'],['Myrtle Beach','默特尔比奇']],
 'United States:SD':[['Sioux Falls','苏福尔斯'],['Rapid City','拉皮德城']],
 'United States:TN':[['Nashville','纳什维尔'],['Memphis','孟菲斯'],['Knoxville','诺克斯维尔'],['Chattanooga','查塔努加']],
 'United States:UT':[['Salt Lake City','盐湖城'],['Provo','普罗沃'],['Park City','帕克城'],['Sandy','桑迪'],['Ogden','奥格登']],
 'United States:VT':[['Burlington','伯灵顿'],['Montpelier','蒙彼利埃']],
 'United States:WV':[['Charleston','查尔斯顿'],['Morgantown','摩根敦'],['Huntington','亨廷顿']],
 'United States:WI':[['Milwaukee','密尔沃基'],['Madison','麦迪逊'],['Green Bay','绿湾']],
 'United States:WY':[['Cheyenne','夏延'],['Jackson','杰克逊'],['Casper','卡斯珀']],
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
 {value:'United States',en:'United States',zh:'美国 (United States)',aliases:'us usa america 美区 美国',states:US_STATES,hasCode:true,stateLabelEn:'State',stateLabelZh:'州',cityPhEn:'San Francisco',cityPhZh:'旧金山 (San Francisco)',postalPh:'94105'},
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
 if(meta?.hasCode){
  if(zh&&zhName)return `${zhName} (${enName})`;
  return code===enName?enName:`${enName} (${code})`;
 }
 return zh?(zhName||enName):enName;
}

function stateDisplayFor(country,stateCode,zh){
 if(!stateCode)return '';
 const meta=countryMeta(country);
 const found=meta.states?.find(([code])=>code===stateCode);
 return found?formatStateLabel(found,meta,zh):stateCode;
}

function buildStateOption(entry,meta,zh){
 const [code,enName,zhName,extra]=entry;
 const usAlias=meta.value==='United States'?(US_STATE_ZH_ALIASES[code]||''):'';
 return {
  value:code,
  enName,
  zhName:zhName||'',
  label:formatStateLabel(entry,meta,zh),
  search:`${code} ${enName} ${zhName||''} ${extra||''} ${usAlias}`.toLowerCase()
 };
}

function resolveStateOption(country,raw,zh=false){
 const meta=countryMeta(country);
 if(!meta.states)return null;
 const cleaned=String(raw||'').trim().replace(/\s+/g,' ');
 if(!cleaned)return null;
 const q=cleaned.toLowerCase();
 const compact=q.replace(/[\s.]/g,'');
 const opts=meta.states.map(entry=>buildStateOption(entry,meta,zh));
 const direct=opts.find(o=>{
  const code=o.value.toLowerCase(),en=o.enName.toLowerCase(),zhN=o.zhName.toLowerCase();
  const zhLabel=zhN?`${zhN} (${o.enName})`.toLowerCase():'';
  const enLabel=meta.hasCode?(o.value===o.enName?en:`${o.enName} (${o.value})`.toLowerCase()):en;
  return o.label.toLowerCase()===q||code===q||code===compact||en===q||(zhN&&(zhN===q||(zhN.endsWith('州')&&zhN.slice(0,-1)===q)))||zhLabel===q||enLabel===q;
 });
 if(direct)return direct;
 if(meta.value==='United States'){
  const aliasCode=US_STATE_EXACT_ALIASES[q]||US_STATE_EXACT_ALIASES[compact];
  if(aliasCode)return opts.find(o=>o.value===aliasCode)||null;
  const paren=cleaned.match(/\(([^()]{2,40})\)\s*$/);
  if(paren){
   const inner=resolveStateOption(country,paren[1],zh);
   if(inner)return inner;
  }
  const dash=cleaned.match(/^([A-Za-z]{2})\s*[-–—,/]\s*(.+)$/)||cleaned.match(/^(.+?)\s*[-–—,/]\s*([A-Za-z]{2})$/);
  if(dash){
   const byFirst=resolveStateOption(country,dash[1],zh),bySecond=resolveStateOption(country,dash[2],zh);
   if(byFirst&&bySecond&&byFirst.value===bySecond.value)return byFirst;
   if(byFirst&&/^[A-Za-z]{2}$/.test(dash[1]))return byFirst;
   if(bySecond&&/^[A-Za-z]{2}$/.test(dash[2]))return bySecond;
  }
 }
 return null;
}

function formatCityLabel(entry,country,zh){
 if(!Array.isArray(entry))return String(entry||'');
 const [enName,zhName]=entry;
 if(country==='United States')return zh&&zhName?`${zhName} (${enName})`:enName;
 return zh?(zhName||enName):enName;
}

function cityDisplayFor(country,stateCode,cityVal,zh){
 if(!cityVal)return '';
 const list=CITIES_BY_REGION[`${country}:${stateCode}`]||[];
 const q=cityVal.trim().toLowerCase();
 for(const entry of list){
  if(Array.isArray(entry)){
   const [enName,zhName]=entry;
   const label=formatCityLabel(entry,country,zh);
   if(enName.toLowerCase()===q||(zhName&&zhName.toLowerCase()===q)||label.toLowerCase()===q)return label;
  }
 }
 return cityVal;
}

function normalizeCityForSubmit(country,stateCode,rawCity){
 const trimmed=String(rawCity||'').trim();
 if(!trimmed||country!=='United States')return trimmed;
 const list=CITIES_BY_REGION[`${country}:${stateCode}`]||[];
 const q=trimmed.toLowerCase();
 for(const entry of list){
  if(Array.isArray(entry)){
   const [enName,zhName]=entry;
   if(enName.toLowerCase()===q||(zhName&&zhName.toLowerCase()===q)||`${zhName} (${enName})`.toLowerCase()===q)return enName;
  }
 }
 const paren=trimmed.match(/\(([A-Za-z][A-Za-z\s.'-]{1,60})\)\s*$/);
 return paren?paren[1].trim():trimmed;
}

function cityPlaceholderFor(meta,zh){
 return zh?(meta.cityPhZh||meta.cityPhEn||'搜索或输入城市 / 区'):(meta.cityPhEn||'Search or type city');
}

/** Check whether an address satisfies all US courier checkout requirements. */
export function isValidCourierAddress(a){
 if(!a||typeof a!=='object')return false;
 const recipient=String(a.recipient||'').trim();
 const phone=toAsciiPunct(a.phone||'').trim();
 const street=String(a.street||'').trim();
 const region=String(a.region||'').trim();
 const postal=normalizeZipInput(a.postal||'');
 const country=String(a.country||'United States').trim()||'United States';
 if(country!=='United States')return false;
 if(a.state!==undefined&&a.state!==''&&!US_STATE_CODES.has(String(a.state).trim()))return false;
 if(!recipient||recipient.length>60)return false;
 if(phone.length<6||phone.length>24||countDigits(phone)<6)return false;
 if(!street||street.length>250)return false;
 if(!region||region.length>150)return false;
 if(!US_ZIP_RE.test(postal))return false;
 return true;
}

/** Extract and validate delivery address fields from a shipping form element. */
export function parseCourierAddress(form){
 const raw=Object.fromEntries([...new FormData(form)].map(([key,value])=>[key,String(value).trim()]));
 const meta=countryMeta(raw.country||'United States');
 const country=meta.value;
 const isUS=country==='United States';
 let stateVal=raw.state||raw.us_state||raw.state_other||'';
 const stateComboInput=typeof form?.querySelector==='function'?form.querySelector('[data-combo-input="state"]'):null;
 if(stateComboInput){
  const visibleState=String(stateComboInput.value||'').trim();
  if(!stateVal||(isUS&&!US_STATE_CODES.has(stateVal))){
   const resolved=resolveStateOption(country,visibleState);
   if(resolved)stateVal=resolved.value;
   else if(!isUS&&visibleState)stateVal=visibleState;
  }
 }
 const city=normalizeCityForSubmit(country,stateVal,raw.region||''),streetLine=raw.street||'',apt=raw.apt||'';
 const regionParts=[city];
 if(stateVal&&!hasRegionToken(city,stateVal))regionParts.push(stateVal);
 if(country&&country!=='Other'&&!hasRegionToken(city,country))regionParts.push(country);
 const phone=toAsciiPunct(raw.phone||'').trim();
 const postal=normalizeZipInput(raw.postal||'');
 const address={recipient:raw.recipient||'',phone,country,state:stateVal,city,apt,streetLine,region:regionParts.filter(Boolean).join(', '),street:apt?`${streetLine}, ${apt}`:streetLine,postal};
 const stateOk=!isUS||US_STATE_CODES.has(stateVal);
 const postalOk=!isUS||US_ZIP_RE.test(address.postal);
 const valid=['recipient','phone','region','street'].every(key=>address[key])&&Boolean(city&&streetLine)&&address.recipient.length<=60&&address.phone.length>=6&&address.phone.length<=24&&countDigits(address.phone)>=6&&address.street.length<=250&&address.region.length<=150&&stateOk&&postalOk;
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
 const isUS=address.country==='United States';
 const checks=[
  ['recipient',!address.recipient?say('Enter recipient name','请填写收件人姓名'):address.recipient.length>60?say('Recipient name is too long (max 60 characters)','收件人姓名不能超过 60 个字符'):''],
  ['phone',!address.phone?say('Enter phone number','请填写联系电话'):(address.phone.length<6||countDigits(address.phone)<6)?say('Enter at least 6 digits','联系电话至少需要 6 位数字'):address.phone.length>24?say('Phone number is too long (max 24 characters)','联系电话不能超过 24 个字符'):''],
  ['state',isUS&&!US_STATE_CODES.has(address.state)?say('Select a valid US state','请选择有效的美国州'):''],
  ['region',!address.city?say('Select or enter a city','请选择或输入城市 / 区'):address.region.length>150?say('City name is too long','城市 / 区名称过长，请精简后重试'):''],
  ['street',!address.streetLine?say('Enter street address','请填写详细街道地址'):address.street.length>250?say('Street and apartment combined must be 250 characters or fewer','街道地址与单元信息合计不能超过 250 个字符'):''],
  ['postal',isUS?(!address.postal?say('Enter ZIP code','请填写 5 位美国邮政编码'):!US_ZIP_RE.test(address.postal)?say('Enter a valid 5-digit US ZIP code (e.g. 94105)','请填写有效的 5 位美国邮编（如 94105）'):''):'']
 ];
 let firstInvalid=null;
 for(const [name,msg] of checks){
  const input=name==='state'?(form.querySelector('[data-combo-input="state"]')||form.querySelector('[name="state"]')):form.querySelector(`[name="${name}"]`);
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
 if(firstInvalid){
  firstInvalid.focus({preventScroll:true});
  firstInvalid.scrollIntoView?.({block:'nearest',behavior:'smooth'});
 }
 return !firstInvalid;
}

/** Clear inline validation error for a single named input. */
function clearFieldError(form,name){
 if(!form||!name)return;
 const input=name==='state'?(form.querySelector('[data-combo-input="state"]')||form.querySelector('[name="state"]')):form.querySelector(`[name="${name}"]`);
 const errEl=form.querySelector(`[data-field-error="${name}"]`);
 if(input){input.classList.remove('is-invalid');input.removeAttribute('aria-invalid');}
 if(errEl){errEl.textContent='';errEl.hidden=true;}
}

/** Render reusable shipping address form fields with searchable 3-level cascading comboboxes. */
export function courierAddressFieldsHtml(a={},lang='en-US',{showDefaultOption=false,isDefault=true}={}){
 const zh=lang==='zh-CN',say=(en,cn)=>zh?cn:en;
 const meta=countryMeta('United States');
 const isLegacyNonUS=Boolean(a.country&&a.country!=='United States');
 const stateValue=US_STATE_CODES.has(a.state)?a.state:(a.country?'':'CA');
 const stateDisplay=stateValue?stateDisplayFor(meta.value,stateValue,zh):String(a.stateText||'');
 const rawCity=isLegacyNonUS?(a.city??''):(a.city??a.region??'');
 const cityVal=cityDisplayFor(meta.value,stateValue,rawCity,zh);
 const field=(name,label,autocomplete,{type='text',max=150,required=true,min=0,placeholder='',val}={})=>`<label>${label}<input name="${name}" type="${type}" autocomplete="shipping ${autocomplete}" maxlength="${max}" ${min?`minlength="${min}"`:''} ${placeholder?`placeholder="${esc(placeholder)}"`:''} ${required?'required':''} value="${esc(val??a[name]??'')}">${required?`<span class="v35-field-error" data-field-error="${name}" role="alert" hidden></span>`:''}</label>`;
 const caret='<span class="v35-combo-caret" aria-hidden="true"><svg width="14" height="14" viewBox="0 0 20 20" fill="none"><path d="M5.5 7.5L10 12l4.5-4.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></span>';
 return `${isLegacyNonUS?`<p class="v35-addr-legacy-note" role="status">${say('Shipping is currently available to US addresses only. Please update the state, city, and ZIP code below.','目前仅支持美国境内配送，请重新选择或填写美国州、城市和 5 位邮编。')}</p>`:''}<div class="address-pair">${field('recipient',say('Recipient (required)','收件人（必填）'),'name',{max:60})}${field('phone',say('Phone (required)','联系电话（必填）'),'tel',{type:'tel',max:24,min:6})}</div>
  <div class="v35-combo-field" data-combo="country">
   <label><span data-country-label>${say('Country / Region','国家 / 地区')}</span>
    <div class="v35-combo-input-wrap">
     <input type="hidden" name="country" value="United States">
     <input type="text" readonly aria-readonly="true" value="${say('United States (US shipping only)','美国（目前仅支持美国境内配送）')}">
    </div>
   </label>
   <ul class="v35-combo-list" role="listbox" data-combo-list="country" hidden></ul>
  </div>
  <div class="address-pair address-region-row">
   <div class="v35-combo-field" data-combo="state">
    <label><span data-state-label>${esc(zh?`${meta.stateLabelZh}（必填）`:`${meta.stateLabelEn} (required)`)}</span>
     <div class="v35-combo-input-wrap">
      <input type="hidden" name="state" value="${esc(stateValue)}">
      <input type="text" data-combo-input="state" role="combobox" aria-autocomplete="list" aria-expanded="false" autocomplete="off" placeholder="${say('Search or select state…','搜索或选择州')}" value="${esc(stateDisplay)}">
      ${caret}
     </div>
     <span class="v35-field-error" data-field-error="state" role="alert" hidden></span>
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
  <div class="address-apt-zip-row">${field('apt',say('Apt / Suite / Unit (optional)','公寓 / 单元（选填）'),'address-line2',{max:60,required:false,placeholder:say('Apt, suite, floor…','单元、楼层、室号'),val:a.apt??''})}${field('postal',say('ZIP code (required)','邮政编码（必填）'),'postal-code',{max:10,required:true,placeholder:meta.postalPh||'94105'})}</div>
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
 if(!countryHidden||!stateHidden||!stateInput||!cityInput)return ()=>{};

 const combos={};
 if(countryInput&&countryList){
  combos.country={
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
  };
 }
 combos.state={
  input:stateInput,list:stateList,open:false,activeIdx:-1,items:[],
  getOptions(){
   const meta=countryMeta(countryHidden.value);
   if(!meta.states)return [];
   return meta.states.map(entry=>buildStateOption(entry,meta,zh));
  },
  getSelectedValue:()=>stateHidden.value,
  select(opt){
   const changed=stateHidden.value!==opt.value;
   stateHidden.value=opt.value;
   stateInput.value=opt.label;
   clearFieldError(form,'state');
   closeCombo('state');
   if(changed){
    cityInput.value='';
    onChange?.();
   }
  },
  onInput(){
   const raw=stateInput.value.trim();
   if(!raw){
    if(stateHidden.value){stateHidden.value='';onChange?.();}
    return;
   }
   const exact=resolveStateOption(countryHidden.value,raw,zh);
   if(exact){
    const changed=stateHidden.value!==exact.value;
    stateHidden.value=exact.value;
    clearFieldError(form,'state');
    if(changed)onChange?.();
   }else if(countryHidden.value==='United States'){
    if(stateHidden.value){stateHidden.value='';onChange?.();}
   }else if(stateHidden.value!==raw){
    stateHidden.value=raw;
    onChange?.();
   }
  },
  onBlur(){
   const raw=stateInput.value.trim();
   if(!raw){
    if(stateHidden.value){stateHidden.value='';onChange?.();}
    return;
   }
   const exact=resolveStateOption(countryHidden.value,raw,zh);
   if(exact){
    if(stateHidden.value===exact.value&&stateInput.value===exact.label)return;
    if(stateHidden.value===exact.value){
     stateInput.value=exact.label;
     clearFieldError(form,'state');
     return;
    }
    this.select(exact);
   }else if(countryHidden.value==='United States'){
    if(stateHidden.value){stateHidden.value='';onChange?.();}
   }else if(stateHidden.value!==raw){
    stateHidden.value=raw;
    onChange?.();
   }
  }
 };
 combos.city={
  input:cityInput,list:cityList,open:false,activeIdx:-1,items:[],
  getOptions(){
   const country=countryHidden.value;
   const key=`${country}:${stateHidden.value}`;
   const list=CITIES_BY_REGION[key]||[];
   return list.map(entry=>{
    if(Array.isArray(entry)){
     const [enName,zhName]=entry;
     const val=formatCityLabel(entry,country,zh);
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
  const filtered=q
   ?all
     .map((o,idx)=>{
      const v=String(o.value||'').toLowerCase(),l=String(o.label||'').toLowerCase();
      const en=String(o.enName||'').toLowerCase(),zhN=String(o.zhName||'').toLowerCase();
      let rank=-1;
      if(v===q||en===q||zhN===q||l===q)rank=0;
      else if(v.startsWith(q)||en.startsWith(q)||zhN.startsWith(q)||l.startsWith(q))rank=1;
      else if(o.search.split(/\s+/).some(tok=>tok===q||tok.startsWith(q)))rank=2;
      else if(o.search.includes(q)||l.includes(q))rank=3;
      return rank>=0?{o,rank,idx}:null;
     })
     .filter(Boolean)
     .sort((a,b)=>a.rank-b.rank||a.idx-b.idx)
     .map(x=>x.o)
   :all;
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
  let selectOnMouseUp=false;
  const pickOption=e=>{
   const opt=e.target.closest('[data-combo-opt]');
   if(opt&&c.open){
    const idx=Number(opt.dataset.comboOpt);
    if(Number.isFinite(idx)&&c.items[idx]){c.select(c.items[idx]);return true;}
   }
   if(e.target.closest('.v35-combo-empty')&&c.open){closeCombo(name);return true;}
   return false;
  };
  bind(c.input,'focus',()=>{
   closeAll(name);
   renderList(name,'');
   if(name!=='city'){c.input.select?.();selectOnMouseUp=true;}
  });
  bind(c.input,'mouseup',e=>{
   if(selectOnMouseUp){selectOnMouseUp=false;if(c.input.value){e.preventDefault();c.input.select?.();}}
  });
  bind(c.input,'click',()=>{
   if(!c.open){closeAll(name);renderList(name,'');}
  });
  bind(c.input,'input',()=>{
   selectOnMouseUp=false;
   c.onInput?.();
   renderList(name,c.input.value);
   if(name==='city')onChange?.();
  });
  bind(c.input,'change',()=>{
   c.onInput?.();
  });
  bind(c.input,'keydown',e=>{
   selectOnMouseUp=false;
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
   selectOnMouseUp=false;
   setTimeout(()=>{
    if(listPointerDown){listPointerDown=false;return;}
    if(c.open)closeCombo(name);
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
 const onDocUp=()=>{listPointerDown=false;};
 document.addEventListener('mouseup',onDocUp);

 const onFormInput=e=>{
  if(e.target?.name)clearFieldError(form,e.target.name);
  else if(e.target?.dataset?.comboInput==='state')clearFieldError(form,'state');
 };
 bind(form,'input',onFormInput);
 const onDocDown=e=>{
  if(!e.target.closest?.('.v35-combo-field'))closeAll();
 };
 document.addEventListener('mousedown',onDocDown);
 syncMetaUI();

 return ()=>{
  document.removeEventListener('mousedown',onDocDown);
  document.removeEventListener('mouseup',onDocUp);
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
export function openAddressPicker({addresses=[],selectedId='',initialEditId='',lang='en-US',initialMode='list',fromAccount=false,onSelect,onSave,onDelete,onSetDefault,onClose}={}){
 const zh=lang==='zh-CN',say=(en,cn)=>zh?cn:en;
 const dialog=document.createElement('dialog'),opener=document.activeElement;
 dialog.className='v35-station-picker v35-address-picker';
 dialog.setAttribute('aria-labelledby','address-picker-title');
 let list=Array.isArray(addresses)?[...addresses]:[];
 let activeId=selectedId||(list.find(a=>a.isDefault)||list[0])?.id||'';
 let mode=(initialMode==='form'||!list.length)?'form':'list';
 let editTargetId=initialEditId&&list.some(a=>a.id===initialEditId)?initialEditId:'';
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
       ${list.map(a=>{const validUS=isValidCourierAddress(a);return `<li class="pickup-station-row v35-address-item ${a.id===activeId?'is-active':''}${!fromAccount&&!validUS?' is-legacy-invalid':''}" data-addr-id="${esc(a.id)}">
        <div class="v35-addr-item-head">
         <div class="v35-addr-item-who"><strong>${esc(a.recipient)}</strong><span>${esc(a.phone)}</span>${a.isDefault?`<span class="v35-addr-badge">${say('Default','默认')}</span>`:''}${!fromAccount&&!validUS?`<span class="v35-addr-badge is-warn">${say('US address required','需完善美国地址')}</span>`:''}</div>
         <button type="button" class="button ${a.id===activeId?'primary':'secondary'} v35-addr-use-btn" data-addr-action="pick" data-addr-id="${esc(a.id)}" ${busy?'disabled':''}>${!fromAccount&&!validUS?say('Update','去完善'):(a.id===activeId?say('Selected','已选'):say('Use','选择'))}</button>
        </div>
        <p class="pickup-row-address">${esc(addressSummaryLine(a))}</p>
        <div class="v35-addr-item-ops">
         ${a.isDefault?'':`<button type="button" class="text-button" data-addr-action="default" data-addr-id="${esc(a.id)}" ${busy?'disabled':''}>${say('Set as default','设为默认')}</button>`}
         <button type="button" class="text-button" data-addr-action="edit" data-addr-id="${esc(a.id)}" ${busy?'disabled':''}>${say('Edit','编辑')}</button>
         <button type="button" class="text-button is-danger" data-addr-action="delete" data-addr-id="${esc(a.id)}" ${busy?'disabled':''}>${say('Delete','删除')}</button>
        </div>
       </li>`;}).join('')}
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
   if(!fromAccount&&!isValidCourierAddress(picked)){
    editTargetId=picked.id;mode='form';
    errorMsg=say('Please complete valid US state, city, street, and 5-digit ZIP code before using this address.','请先完善有效的美国州、城市、街道和 5 位邮编后再使用该地址。');
    render();
    const form=dialog.querySelector('#address-book-modal-form');
    if(form)validateAddressForm(form,lang);
    return;
   }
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
