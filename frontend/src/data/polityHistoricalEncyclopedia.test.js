import { getPolityEncyclopediaEntry } from "./polityHistoricalEncyclopedia";
import { additionalCountryProfiles } from "./additionalCountryProfiles";

describe("polityHistoricalEncyclopedia - Comprehensive Historical Integrity", () => {
  describe("Anti-amphitheater bug fix & Antiquity profiles at -165 BCE", () => {
    it("profiles Xiongnu with authentic nomadic data and Noin-Ula image (NO Colosseum or Mediterranean)", () => {
      const xiongnuPolity = {
        name: "Xiongnu",
        seshatId: "mn_hunnu_emp",
        fromYear: -170,
        toYear: -165,
      };
      const entry = getPolityEncyclopediaEntry(xiongnuPolity, -165, []);
      expect(entry).toBeDefined();
      expect(entry.nameRu).toMatch(/Хунну|Сюнну/i);
      expect(entry.region).toMatch(/Центральная Азия|Степ/i);
      expect(entry.region).not.toMatch(/Средиземноморье/i);
      expect(entry.imageUrl).toMatch(/Noin-Ula/i);
      expect(entry.imageUrl).not.toMatch(/Colosseo/i);
      expect(entry.overview).not.toMatch(/Cliopatria|Seshat/i);
      expect(entry.capital).toMatch(/Орхон|Лунтин/i);
      expect(entry.religion).toMatch(/Тенгри|Неб/i);
    });

    it("profiles Roman Republic with Roman Forum (NO Palmyra or Colosseum)", () => {
      const romanRep = {
        name: "(Roman Republic)",
        seshatId: "it_roman_rep_2",
        fromYear: -170,
        toYear: -165,
      };
      const entry = getPolityEncyclopediaEntry(romanRep, -165, []);
      expect(entry).toBeDefined();
      expect(entry.nameRu).toMatch(/Римская республика/i);
      expect(entry.capital).toMatch(/Рим/i);
      expect(entry.region).toMatch(/Италия|Средиземномор/i);
      expect(entry.region).not.toMatch(/Ближний Восток/i);
      expect(entry.imageUrl).toMatch(/Forum_Romanum/i);
      expect(entry.imageUrl).not.toMatch(/Palmyra/i);
      expect(entry.imageUrl).not.toMatch(/Colosseo/i);
    });

    it("profiles Parthian Empire with Arsacids Nisa fortress", () => {
      const parthia = {
        name: "Parthian Empire",
        seshatId: "ir_parthian_emp_1",
        fromYear: -239,
        toYear: -165,
      };
      const entry = getPolityEncyclopediaEntry(parthia, -165, []);
      expect(entry).toBeDefined();
      expect(entry.nameRu).toMatch(/Парфянское царство|Аршакиды/i);
      expect(entry.imageUrl).toMatch(/Nisa/i);
      expect(entry.imageUrl).not.toMatch(/Colosseo/i);
    });

    it("profiles Greco-Bactrian Kingdom with Ai-Khanoum", () => {
      const bactria = {
        name: "Greco-Bactrian Kingdom",
        seshatId: "af_greco_bactrian_k",
        fromYear: -170,
        toYear: -165,
      };
      const entry = getPolityEncyclopediaEntry(bactria, -165, []);
      expect(entry).toBeDefined();
      expect(entry.nameRu).toMatch(/Греко-Бактрийское/i);
      expect(entry.imageUrl).toMatch(/Ai_Khanoum/i);
      expect(entry.imageUrl).not.toMatch(/Colosseo/i);
    });

    it("profiles Carthage with Punic Port", () => {
      const carthage = {
        name: "(Carthage)",
        seshatId: "tn_carthage_emp",
        fromYear: -197,
        toYear: -165,
      };
      const entry = getPolityEncyclopediaEntry(carthage, -165, []);
      expect(entry).toBeDefined();
      expect(entry.nameRu).toMatch(/Карфаген/i);
      expect(entry.imageUrl).toMatch(/Punic_Port/i);
      expect(entry.imageUrl).not.toMatch(/Colosseo/i);
    });

    it("profiles Seleucid Empire with authentic coinage and history", () => {
      const seleucids = {
        name: "(Seleucid Empire)",
        seshatId: "ir_seleucid_emp",
        fromYear: -170,
        toYear: -165,
      };
      const entry = getPolityEncyclopediaEntry(seleucids, -165, []);
      expect(entry).toBeDefined();
      expect(entry.nameRu).toMatch(/Селевкид/i);
      expect(entry.imageUrl).toMatch(/Tetradrachm_Seleukos/i);
      expect(entry.imageUrl).not.toMatch(/Colosseo/i);
    });

    it("profiles Ptolemaic Kingdom with Edfu Temple", () => {
      const ptolemy = {
        name: "Ptolemaic Kingdom",
        seshatId: "eg_ptolemaic_k_2",
        fromYear: -170,
        toYear: -165,
      };
      const entry = getPolityEncyclopediaEntry(ptolemy, -165, []);
      expect(entry).toBeDefined();
      expect(entry.nameRu).toMatch(/Птолеме/i);
      expect(entry.imageUrl).toMatch(/Edfu/i);
      expect(entry.imageUrl).not.toMatch(/Colosseo/i);
    });

    it("profiles Shunga Empire with Sanchi Stupa", () => {
      const shunga = {
        name: "Shunga Empire",
        seshatId: "in_sunga_emp",
        fromYear: -170,
        toYear: -165,
      };
      const entry = getPolityEncyclopediaEntry(shunga, -165, []);
      expect(entry).toBeDefined();
      expect(entry.nameRu).toMatch(/Шунга/i);
      expect(entry.imageUrl).toMatch(/Sanchi/i);
      expect(entry.imageUrl).not.toMatch(/Colosseo/i);
    });

    it("profiles Kingdom of Armenia with Garni Temple", () => {
      const armenia = {
        name: "Kingdom of Armenia",
        seshatId: "am_artaxiad",
        fromYear: -188,
        toYear: -127,
      };
      const entry = getPolityEncyclopediaEntry(armenia, -165, []);
      expect(entry).toBeDefined();
      expect(entry.nameRu).toMatch(/Великая Армения/i);
      expect(entry.imageUrl).toMatch(/Garni/i);
      expect(entry.imageUrl).not.toMatch(/Colosseo/i);
    });

    it("profiles Kingdom of Pergamon with Pergamon theater", () => {
      const pergamon = {
        name: "Kingdom of Pergamon",
        seshatId: "tr_pergamon_k",
        fromYear: -188,
        toYear: -165,
      };
      const entry = getPolityEncyclopediaEntry(pergamon, -165, []);
      expect(entry).toBeDefined();
      expect(entry.nameRu).toMatch(/Пергам/i);
      expect(entry.imageUrl).toMatch(/Pergamon/i);
      expect(entry.imageUrl).not.toMatch(/Colosseo/i);
    });

    it("profiles Kingdom of Numidia with Medracen royal mausoleum", () => {
      const numidia = {
        name: "Kingdom of Numidia",
        seshatId: "dz_numidia",
        fromYear: -197,
        toYear: -111,
      };
      const entry = getPolityEncyclopediaEntry(numidia, -165, []);
      expect(entry).toBeDefined();
      expect(entry.nameRu).toMatch(/Нумиди/i);
      expect(entry.imageUrl).toMatch(/Medracen/i);
      expect(entry.imageUrl).not.toMatch(/Colosseo/i);
    });
  });

  describe("Polities across Middle Ages & Early Modern epochs", () => {
    it("profiles Sasanian Empire with Taq-i Kisra arch", () => {
      const entry = getPolityEncyclopediaEntry(
        { name: "Sasanian Empire", seshatId: "ir_sassanid_emp_1", fromYear: 224, toYear: 651 },
        400,
        []
      );
      expect(entry.nameRu).toMatch(/Сасанид/i);
      expect(entry.imageUrl).toMatch(/Taq-i_Kisra/i);
      expect(entry.imageUrl).not.toMatch(/Colosseo/i);
    });

    it("profiles Gokturk Khaganate with Kul Tigin monument", () => {
      const entry = getPolityEncyclopediaEntry(
        { name: "Gokturk Khaganate", seshatId: "mn_turkic_khaganate", fromYear: 552, toYear: 744 },
        600,
        []
      );
      expect(entry.nameRu).toMatch(/Тюркский каганат/i);
      expect(entry.imageUrl).toMatch(/K%C3%BCl_Tigin/i);
    });

    it("profiles Mongol Empire with Karakorum", () => {
      const entry = getPolityEncyclopediaEntry(
        { name: "Mongol Empire", seshatId: "mn_mongol_emp", fromYear: 1206, toYear: 1294 },
        1250,
        []
      );
      expect(entry.nameRu).toMatch(/Монгольская империя/i);
      expect(entry.imageUrl).toMatch(/Karakorum/i);
    });

    it("profiles Ottoman Empire with Suleymaniye Mosque", () => {
      const entry = getPolityEncyclopediaEntry(
        { name: "Ottoman Empire", seshatId: "tr_ottoman_emp_1", fromYear: 1299, toYear: 1922 },
        1550,
        []
      );
      expect(entry.nameRu).toMatch(/Османская империя/i);
      expect(entry.imageUrl).toMatch(/Suleymaniye/i);
      expect(entry.imageUrl).not.toMatch(/Palmyra/i);
    });

    it("profiles Mughal Empire with Taj Mahal", () => {
      const entry = getPolityEncyclopediaEntry(
        { name: "Mughal Empire", seshatId: "in_mughal_emp", fromYear: 1526, toYear: 1857 },
        1650,
        []
      );
      expect(entry.nameRu).toMatch(/Великих Моголов/i);
      expect(entry.imageUrl).toMatch(/Taj_Mahal/i);
      expect(entry.imageUrl).not.toMatch(/Colosseo/i);
    });

    it("profiles Holy Roman Empire with Aachen Cathedral", () => {
      const entry = getPolityEncyclopediaEntry(
        { name: "Holy Roman Empire", seshatId: "de_empire_1", fromYear: 962, toYear: 1806 },
        1200,
        []
      );
      expect(entry.nameRu).toMatch(/Священная Римская империя/i);
      expect(entry.imageUrl).toMatch(/Aachen/i);
      expect(entry.imageUrl).not.toMatch(/Palmyra/i);
    });

    it("profiles Kievan Rus with Saint Sophia", () => {
      const entry = getPolityEncyclopediaEntry(
        { name: "Kievan Rus", seshatId: "ru_kievan_rus", fromYear: 882, toYear: 1240 },
        1050,
        []
      );
      expect(entry.nameRu).toMatch(/Киевская Русь|Древнерусское/i);
      expect(entry.imageUrl).toMatch(/Sophia_Kyiv/i);
    });
  });

  describe("Fallback synthesizer - Absolute safety & zero foreign landmarks", () => {
    it("ensures unprofiled polities receive imageUrl: null (clean seal/landmark card) and NEVER foreign photos", () => {
      const obscurePolity = {
        name: "Unknown Barbarian Chieftaincy",
        fromYear: -300,
        toYear: -100,
      };
      const entry = getPolityEncyclopediaEntry(obscurePolity, -200, []);
      expect(entry).toBeDefined();
      expect(entry.imageUrl).toBeNull();
      expect(entry.imageCaption).toBeTruthy();
      expect(entry.overview).not.toMatch(/Cliopatria|Seshat/i);
    });

    it("spatially determines region from geographic coordinates", () => {
      const northernTribe = {
        name: "Taiga Hunters",
        fromYear: -500,
        toYear: -200,
        coordinates: [105.0, 56.0], // Siberia / Baikal
      };
      const entry = getPolityEncyclopediaEntry(northernTribe, -300, []);
      expect(entry.region).toMatch(/Восточная Азия|Центральная Азия|Степ/i);
      expect(entry.imageUrl).toBeNull();
    });

    it("does not false-match 'oman' in Roman or Ottoman as Middle East", () => {
      const romanTribe = {
        name: "Romano-British Civitas",
        fromYear: 100,
        toYear: 300,
      };
      const entry = getPolityEncyclopediaEntry(romanTribe, 200, []);
      expect(entry.region).not.toMatch(/Ближний Восток/i);
      expect(entry.imageUrl).toBeNull();
    });
  });

  describe("Spain Profile Verification", () => {
    it("verifies Spain in additionalCountryProfiles uses Alhambra and NOT Colosseum", () => {
      const spainProfile = additionalCountryProfiles.spain;
      expect(spainProfile).toBeDefined();
      expect(spainProfile.imageUrl).toMatch(/Alhambra/i);
      expect(spainProfile.imageUrl).not.toMatch(/Colosseo/i);
      expect(spainProfile.imageCaption).toMatch(/Альгамбра/i);
    });
  });
});
