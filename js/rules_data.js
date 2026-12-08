// 本檔案由 tools/build_data.py 自動從 data/rules.json 生成，請勿手動修改
window.RULES_DATA = {
  "version": "1.1.0",
  "fixed_texts": {
    "water_reminder": "提醒：吃保健品一律配常溫白開水，茶與咖啡請錯開 1–2 小時",
    "disclaimer": "本工具僅供一般營養衛教與服用時段參考，不取代醫師或藥師診斷；慢性病處方藥切勿自行停藥或減藥。",
    "combo_overlap_warning": "所選複方與單方成分重疊，請留意每日總量",
    "lazy_mode_note": "依各品項適合時段取最大交集，盡可能集約成最少餐次"
  },
  "time_slots": [
    {
      "id": "wake_empty",
      "label": "起床空腹",
      "order": 1,
      "ref_time": "07:00"
    },
    {
      "id": "breakfast",
      "label": "早餐（隨餐／飯後）",
      "order": 2,
      "ref_time": "08:00"
    },
    {
      "id": "lunch",
      "label": "午餐（隨餐／飯後）",
      "order": 3,
      "ref_time": "12:30"
    },
    {
      "id": "dinner",
      "label": "晚餐（隨餐／飯後）",
      "order": 4,
      "ref_time": "18:30"
    },
    {
      "id": "bedtime",
      "label": "睡前",
      "order": 5,
      "ref_time": "22:30"
    }
  ],
  "categories": [
    {
      "id": "cardio",
      "label": "魚油與紅麴類",
      "order": 1
    },
    {
      "id": "daily",
      "label": "維他命與葉黃素類",
      "order": 2
    },
    {
      "id": "bone",
      "label": "鈣鎂與膠原類",
      "order": 3
    },
    {
      "id": "gut",
      "label": "益生菌與植萃類",
      "order": 4
    },
    {
      "id": "women",
      "label": "鐵劑與蔓越莓類",
      "order": 5
    },
    {
      "id": "amino",
      "label": "胺基酸與肌酸類",
      "order": 6
    }
  ],
  "preset_packs": [
    {
      "id": "pack_office",
      "label": "上班族常見組合",
      "items": [
        "vit_b",
        "lutein",
        "fish_oil",
        "probiotics"
      ]
    },
    {
      "id": "pack_senior",
      "label": "長輩常見組合",
      "items": [
        "multi_vit",
        "calcium",
        "vit_d3",
        "fish_oil"
      ]
    }
  ],
  "supplements": [
    {
      "id": "fish_oil",
      "name": "魚油",
      "name_sub": "Omega-3",
      "category": "cardio",
      "aliases": [
        "大研魚油",
        "好市多魚油",
        "永信魚油",
        "深海魚油",
        "Omega-3"
      ],
      "schedule": {
        "preferred": [
          "dinner"
        ],
        "alternatives": [
          "lunch",
          "breakfast"
        ],
        "timing": "after_meal"
      },
      "tip": "隨餐配油脂，吸收率才高。",
      "extra_notices": [
        "與避孕藥併用恐降魚油效果，請先問藥師",
        "對魚類或海鮮過敏者請避開"
      ]
    },
    {
      "id": "natto",
      "name": "納豆激酶",
      "name_sub": null,
      "category": "cardio",
      "aliases": [
        "納豆膠囊",
        "納豆激酶膠囊"
      ],
      "schedule": {
        "preferred": [
          "dinner",
          "bedtime"
        ],
        "alternatives": [],
        "timing": "after_meal"
      },
      "tip": "一般建議晚餐後或睡前補充",
      "extra_notices": [
        "血壓偏低者食用前請先諮詢醫師"
      ]
    },
    {
      "id": "red_yeast",
      "name": "紅麴",
      "name_sub": null,
      "category": "cardio",
      "aliases": [
        "紅麴膠囊",
        "紅麴錠"
      ],
      "schedule": {
        "preferred": [
          "dinner",
          "bedtime"
        ],
        "alternatives": [],
        "timing": "after_meal"
      },
      "tip": "一般建議晚餐後或睡前食用",
      "extra_notices": [
        "切勿配葡萄柚汁，恐增身體負擔",
        "肝腎功能異常或懷孕者請勿食用"
      ]
    },
    {
      "id": "q10",
      "name": "輔酶 Q10",
      "name_sub": null,
      "category": "cardio",
      "aliases": [
        "輔酵素Q10",
        "還原型Q10",
        "輔酶Q10"
      ],
      "schedule": {
        "preferred": [
          "breakfast",
          "lunch"
        ],
        "alternatives": [],
        "timing": "after_meal"
      },
      "tip": "白天隨餐吃，避免晚上睡不著。",
      "extra_notices": [
        "15歲以下、懷孕及哺乳期不宜食用"
      ]
    },
    {
      "id": "multi_vit",
      "name": "綜合維他命",
      "name_sub": null,
      "category": "daily",
      "aliases": [
        "綜合維他命礦物質",
        "銀髮綜合維他命",
        "綜合維他命錠",
        "善存"
      ],
      "schedule": {
        "preferred": [
          "breakfast",
          "lunch"
        ],
        "alternatives": [
          "dinner"
        ],
        "timing": "after_meal"
      },
      "tip": "飯後吃好吸收，白天吃較不影響睡眠。",
      "extra_notices": []
    },
    {
      "id": "vit_b",
      "name": "維生素 B 群",
      "name_sub": null,
      "category": "daily",
      "aliases": [
        "綜合B群",
        "緩釋B群",
        "酵母B群",
        "克補"
      ],
      "schedule": {
        "preferred": [
          "breakfast",
          "lunch"
        ],
        "alternatives": [],
        "timing": "after_meal"
      },
      "tip": "隨時可吃，怕影響睡眠者建議白天吃",
      "extra_notices": []
    },
    {
      "id": "vit_c",
      "name": "維生素 C",
      "name_sub": null,
      "category": "daily",
      "aliases": [
        "維他命C",
        "發泡錠",
        "緩釋維他命C"
      ],
      "schedule": {
        "preferred": [
          "breakfast",
          "lunch",
          "dinner"
        ],
        "alternatives": [
          "bedtime"
        ],
        "timing": "after_meal"
      },
      "tip": "飯後吃較不傷胃，搭鐵劑吸收更好。",
      "extra_notices": [
        "曾有腎結石體質者，避免高劑量補充"
      ]
    },
    {
      "id": "vit_d3",
      "name": "維生素 D3",
      "name_sub": null,
      "category": "bone",
      "aliases": [
        "維他命D3",
        "D3滴劑",
        "D3軟膠囊"
      ],
      "schedule": {
        "preferred": [
          "breakfast",
          "lunch"
        ],
        "alternatives": [
          "dinner"
        ],
        "timing": "after_meal"
      },
      "tip": "脂溶性，隨餐配油脂才好吸收。",
      "extra_notices": []
    },
    {
      "id": "lutein",
      "name": "葉黃素",
      "name_sub": null,
      "category": "daily",
      "aliases": [
        "游離型葉黃素",
        "酯化型葉黃素",
        "液態葉黃素"
      ],
      "schedule": {
        "preferred": [
          "breakfast",
          "lunch"
        ],
        "alternatives": [
          "dinner"
        ],
        "timing": "after_meal"
      },
      "tip": "脂溶性，飯後馬上吃吸收最好。",
      "extra_notices": []
    },
    {
      "id": "cod_liver",
      "name": "魚肝油",
      "name_sub": "A+D",
      "category": "daily",
      "aliases": [
        "白色魚肝油",
        "魚肝油膠囊",
        "維生素AD膠囊"
      ],
      "schedule": {
        "preferred": [
          "breakfast",
          "lunch"
        ],
        "alternatives": [
          "dinner"
        ],
        "timing": "after_meal"
      },
      "tip": "飯後馬上吃，別跟魚油搞混囉。",
      "extra_notices": []
    },
    {
      "id": "calcium",
      "name": "鈣片",
      "name_sub": null,
      "category": "bone",
      "aliases": [
        "挺立鈣",
        "威德檸檬酸鈣",
        "檸檬酸鈣",
        "海藻鈣"
      ],
      "schedule": {
        "preferred": [
          "dinner",
          "bedtime"
        ],
        "alternatives": [
          "lunch"
        ],
        "timing": "after_meal"
      },
      "tip": "建議晚餐後或睡前吃，可分次補充",
      "extra_notices": []
    },
    {
      "id": "magnesium",
      "name": "鎂",
      "name_sub": null,
      "category": "bone",
      "aliases": [
        "甘胺酸鎂",
        "檸檬酸鎂",
        "海藻鎂"
      ],
      "schedule": {
        "preferred": [
          "dinner",
          "bedtime"
        ],
        "alternatives": [],
        "timing": "after_meal"
      },
      "tip": "建議晚餐後或睡前吃，甘胺酸鎂較溫和",
      "extra_notices": []
    },
    {
      "id": "glucosamine",
      "name": "葡萄糖胺",
      "name_sub": null,
      "category": "bone",
      "aliases": [
        "食品級葡萄糖胺",
        "葡萄糖胺膠囊",
        "鹽酸鹽葡萄糖胺",
        "Move Free 益節"
      ],
      "schedule": {
        "preferred": [
          "breakfast",
          "lunch",
          "dinner"
        ],
        "alternatives": [],
        "timing": "with_meal"
      },
      "tip": "飯後吃減少腸胃不適。",
      "extra_notices": [
        "對蝦蟹甲殼過敏者，請確認原料來源"
      ]
    },
    {
      "id": "uc2_collagen",
      "name": "UC2／膠原蛋白",
      "name_sub": null,
      "category": "bone",
      "aliases": [
        "挺立UC2",
        "非變性二型膠原",
        "膠原蛋白粉"
      ],
      "schedule": {
        "preferred": [
          "wake_empty",
          "bedtime"
        ],
        "alternatives": [],
        "timing": "empty_stomach"
      },
      "tip": "空腹吃，減少被胃酸破壞。",
      "extra_notices": [
        "對雞、魚或豬來源過敏者請看標示"
      ]
    },
    {
      "id": "probiotics",
      "name": "益生菌",
      "name_sub": null,
      "category": "gut",
      "aliases": [
        "威德益生菌",
        "永信益生菌",
        "乳酸菌粉",
        "益生菌膠囊"
      ],
      "schedule": {
        "preferred": [
          "wake_empty",
          "bedtime"
        ],
        "alternatives": [
          "breakfast"
        ],
        "timing": "empty_stomach"
      },
      "tip": "配冷溫水（≤ 40°C），別配熱水。",
      "extra_notices": []
    },
    {
      "id": "enzyme",
      "name": "消化／鳳梨酵素",
      "name_sub": null,
      "category": "gut",
      "aliases": [
        "消化酵素膠囊",
        "鳳梨酵素膠囊",
        "綜合酵素"
      ],
      "schedule": {
        "preferred": [
          "breakfast",
          "lunch",
          "dinner"
        ],
        "alternatives": [],
        "timing": "after_meal"
      },
      "tip": "飯後馬上吃，幫助分解食物。",
      "extra_notices": []
    },
    {
      "id": "turmeric",
      "name": "薑黃",
      "name_sub": "薑黃素",
      "category": "gut",
      "aliases": [
        "紅薑黃膠囊",
        "紅薑黃",
        "博士紅薑黃"
      ],
      "schedule": {
        "preferred": [
          "breakfast",
          "lunch",
          "dinner"
        ],
        "alternatives": [],
        "timing": "with_meal"
      },
      "tip": "脂溶性成分，建議飯後搭含油脂正餐吃",
      "extra_notices": [
        "胃潰瘍或腸胃敏感者，勿空腹或過量",
        "生理期量多或懷孕期間建議先暫停"
      ]
    },
    {
      "id": "garlic",
      "name": "大蒜精",
      "name_sub": null,
      "category": "gut",
      "aliases": [
        "無臭大蒜精",
        "大蒜素膠囊",
        "蒜頭精"
      ],
      "schedule": {
        "preferred": [
          "dinner"
        ],
        "alternatives": [
          "lunch"
        ],
        "timing": "with_meal"
      },
      "tip": "晚餐吃，避開白天口氣尷尬。",
      "extra_notices": []
    },
    {
      "id": "iron",
      "name": "鐵劑",
      "name_sub": null,
      "category": "women",
      "aliases": [
        "甘胺酸亞鐵",
        "血紅素鐵",
        "鐵劑膠囊"
      ],
      "schedule": {
        "preferred": [
          "breakfast",
          "wake_empty"
        ],
        "alternatives": [
          "lunch",
          "dinner"
        ],
        "timing": "after_meal"
      },
      "tip": "空腹吸收較好，腸胃敏感可改飯後吃",
      "extra_notices": []
    },
    {
      "id": "cranberry",
      "name": "蔓越莓膠囊",
      "name_sub": null,
      "category": "women",
      "aliases": [
        "蔓越莓膠囊",
        "蔓越莓錠",
        "前花青素膠囊"
      ],
      "schedule": {
        "preferred": [
          "breakfast",
          "lunch",
          "dinner"
        ],
        "alternatives": [],
        "timing": "after_meal"
      },
      "tip": "飯後吃不傷胃，記得多喝白開水。",
      "extra_notices": [
        "有草酸鈣結石體質者，避免過量補充"
      ]
    },
    {
      "id": "glutamine",
      "name": "麩醯胺酸",
      "name_sub": "L-Glutamine",
      "category": "amino",
      "aliases": [
        "左旋麩醯胺酸",
        "L-麩醯胺酸",
        "麩醯胺酸粉"
      ],
      "schedule": {
        "preferred": [
          "wake_empty"
        ],
        "alternatives": [
          "bedtime",
          "breakfast"
        ],
        "timing": "empty_stomach"
      },
      "tip": "建議空腹配冷溫水吃，水溫勿超過40度",
      "extra_notices": [
        "癲癇或服抗癲癇藥者，食用前請先問醫師",
        "懷孕、哺乳或療程中，補充前請先問醫師"
      ]
    },
    {
      "id": "creatine",
      "name": "肌酸",
      "name_sub": "Creatine",
      "category": "amino",
      "aliases": [
        "一水肌酸",
        "水合肌酸",
        "肌酸粉",
        "Creatine"
      ],
      "schedule": {
        "preferred": [
          "lunch"
        ],
        "alternatives": [
          "dinner",
          "breakfast"
        ],
        "timing": "with_meal"
      },
      "tip": "每日固定隨餐吃即可，記得多喝白開水",
      "extra_notices": [
        "食藥署提醒：食用前應諮詢醫師或營養師",
        "恐讓抽血肌酸酐偏高，健檢前請告知醫師",
        "長期吃消炎止痛藥或利尿劑，請先問醫師"
      ]
    }
  ],
  "combos": [
    {
      "id": "combo_natto_red_yeast",
      "name": "納豆紅麴（複方）",
      "category": "cardio",
      "include_ids": [
        "natto",
        "red_yeast"
      ],
      "aliases": [
        "納豆紅麴",
        "紅麴納豆"
      ],
      "schedule": {
        "preferred": [
          "dinner"
        ],
        "alternatives": [
          "bedtime"
        ],
        "timing": "after_meal"
      },
      "tip": "一般建議晚餐後或睡前食用"
    },
    {
      "id": "combo_natto_red_yeast_q10",
      "name": "納豆紅麴＋Q10（複方）",
      "category": "cardio",
      "include_ids": [
        "natto",
        "red_yeast",
        "q10"
      ],
      "aliases": [
        "納豆紅麴Q10",
        "納豆紅麴加Q10"
      ],
      "schedule": {
        "preferred": [
          "dinner"
        ],
        "alternatives": [
          "lunch"
        ],
        "timing": "after_meal"
      },
      "tip": "晚餐後隨餐吃，怕影響睡眠可改午餐後"
    },
    {
      "id": "combo_cal_d3_mg",
      "name": "鈣鎂D（複方）",
      "category": "bone",
      "include_ids": [
        "calcium",
        "vit_d3",
        "magnesium"
      ],
      "aliases": [
        "鈣鎂D",
        "海藻鈣加D3"
      ],
      "schedule": {
        "preferred": [
          "dinner"
        ],
        "alternatives": [
          "lunch"
        ],
        "timing": "after_meal"
      },
      "tip": "含脂溶性D3，建議晚餐後隨餐一起吃"
    },
    {
      "id": "combo_lutein_fish_oil",
      "name": "葉黃素＋魚油（複方）",
      "category": "daily",
      "include_ids": [
        "lutein",
        "fish_oil"
      ],
      "aliases": [
        "葉黃素魚油"
      ],
      "schedule": {
        "preferred": [
          "lunch"
        ],
        "alternatives": [
          "dinner",
          "breakfast"
        ],
        "timing": "after_meal"
      },
      "tip": "兩者皆為脂溶性，午餐或晚餐後隨餐吃"
    }
  ],
  "drug_brand_notices": [
    {
      "id": "drug_viartril",
      "brand": "維骨力",
      "keywords": [
        "維骨力"
      ],
      "related_supplement_id": "glucosamine",
      "message": "正版維骨力屬指示藥品，請依藥袋或洽藥師"
    },
    {
      "id": "drug_alinamin",
      "brand": "合利他命系列",
      "keywords": [
        "合利他命",
        "合力他命",
        "合利他命EX",
        "合力他命EX"
      ],
      "related_supplement_id": "vit_b",
      "message": "常見屬指示藥品，請依包裝標示或洽藥師"
    },
    {
      "id": "drug_biofermin",
      "brand": "表飛鳴",
      "keywords": [
        "表飛鳴",
        "新表飛鳴"
      ],
      "related_supplement_id": "probiotics",
      "message": "常見屬指示藥品，請依包裝標示或洽藥師"
    },
    {
      "id": "drug_hicee",
      "brand": "愛喜",
      "keywords": [
        "愛喜"
      ],
      "related_supplement_id": "vit_c",
      "message": "部分型號屬指示藥品，請依包裝標示或洽藥師"
    }
  ],
  "safety_rules": [
    {
      "id": "anticoagulant",
      "group": "drug",
      "label": "抗凝血／通血路藥",
      "examples": [
        "阿斯匹靈",
        "保栓通",
        "華法林"
      ],
      "triggers": [
        "fish_oil",
        "natto",
        "turmeric",
        "garlic",
        "cranberry",
        "enzyme"
      ],
      "level": "danger",
      "icon": "🔴",
      "message": "併用抗凝血藥易增出血風險，勿自行同吃"
    },
    {
      "id": "anticoagulant_q10",
      "group": "drug",
      "label": "抗凝血藥（Warfarin）",
      "examples": [
        "華法林"
      ],
      "triggers": [
        "q10"
      ],
      "level": "danger",
      "icon": "🔴",
      "message": "Q10可能降低抗凝血藥效，勿自行併用"
    },
    {
      "id": "statin",
      "group": "drug",
      "label": "降血脂藥（Statin 類）",
      "examples": [],
      "triggers": [
        "red_yeast"
      ],
      "level": "danger",
      "icon": "🔴",
      "message": "紅麴與降血脂藥成分重疊，切勿併用"
    },
    {
      "id": "surgery",
      "group": "surgery",
      "label": "近期 2–3 週手術或拔牙",
      "examples": [],
      "triggers": [
        "fish_oil",
        "natto",
        "garlic",
        "turmeric"
      ],
      "level": "danger",
      "icon": "🔴",
      "message": "具活血特性，手術或拔牙前2–3週請先暫停食用"
    },
    {
      "id": "thalassemia",
      "group": "condition",
      "label": "地中海貧血",
      "examples": [],
      "triggers": [
        "iron"
      ],
      "level": "danger",
      "icon": "🔴",
      "message": "地中海貧血不可額外補充鐵劑，以免造成身體負擔"
    },
    {
      "id": "liver_red_yeast",
      "group": "condition",
      "label": "肝功能異常",
      "examples": [],
      "triggers": [
        "red_yeast"
      ],
      "level": "danger",
      "icon": "🔴",
      "message": "肝功能異常者切勿食用紅麴，請先問醫師"
    },
    {
      "id": "kidney_creatine",
      "group": "condition",
      "label": "腎功能不佳／心衰竭",
      "examples": [],
      "triggers": [
        "creatine"
      ],
      "level": "danger",
      "icon": "🔴",
      "message": "腎功能不佳或心衰竭者，切勿自行吃肌酸"
    },
    {
      "id": "anticoagulant_glucosamine",
      "group": "drug",
      "label": "抗凝血藥（Warfarin）",
      "examples": [
        "華法林"
      ],
      "triggers": [
        "glucosamine"
      ],
      "level": "warning",
      "icon": "⚠️",
      "message": "葡萄糖胺配抗凝血藥，食用前請先問醫師"
    },
    {
      "id": "antihypertensive",
      "group": "drug",
      "label": "降血壓藥",
      "examples": [],
      "triggers": [
        "fish_oil",
        "natto"
      ],
      "level": "warning",
      "icon": "⚠️",
      "message": "併用降血壓藥恐讓血壓過低，請先問醫師"
    },
    {
      "id": "bone_abx_thyroid",
      "group": "drug",
      "label": "骨鬆藥／抗生素／甲狀腺藥",
      "examples": [],
      "triggers": [
        "multi_vit",
        "calcium",
        "magnesium",
        "iron"
      ],
      "level": "warning",
      "icon": "⚠️",
      "message": "與藥隔2小時，甲狀腺藥須隔4小時以上"
    },
    {
      "id": "abx_probiotics",
      "group": "drug",
      "label": "抗生素",
      "examples": [],
      "triggers": [
        "probiotics"
      ],
      "level": "warning",
      "icon": "⚠️",
      "message": "吃抗生素時，益生菌要錯開2小時以上"
    },
    {
      "id": "pregnancy",
      "group": "condition",
      "label": "懷孕／備孕",
      "examples": [],
      "triggers": [
        "red_yeast",
        "q10",
        "turmeric"
      ],
      "level": "warning",
      "icon": "⚠️",
      "message": "孕期／備孕不建議食用此品項，請先諮詢產檢醫師"
    },
    {
      "id": "gallstone",
      "group": "condition",
      "label": "膽結石",
      "examples": [],
      "triggers": [
        "turmeric"
      ],
      "level": "warning",
      "icon": "⚠️",
      "message": "薑黃會刺激膽囊收縮，膽結石族群請避免食用"
    },
    {
      "id": "kidney",
      "group": "condition",
      "label": "中重度腎臟病",
      "examples": [],
      "triggers": [
        "magnesium",
        "glucosamine",
        "red_yeast"
      ],
      "level": "warning",
      "icon": "⚠️",
      "message": "腎臟代謝負荷考量，請務必經主治醫師同意再吃"
    },
    {
      "id": "liver_caution",
      "group": "condition",
      "label": "肝功能異常",
      "examples": [],
      "triggers": [
        "cod_liver",
        "turmeric",
        "iron",
        "glutamine"
      ],
      "level": "warning",
      "icon": "⚠️",
      "message": "肝功能異常者補充前，請先詢問主治醫師"
    },
    {
      "id": "kidney_glutamine",
      "group": "condition",
      "label": "腎功能異常／限蛋白",
      "examples": [],
      "triggers": [
        "glutamine"
      ],
      "level": "warning",
      "icon": "⚠️",
      "message": "腎功能異常或限蛋白者，食用前請先問醫師"
    }
  ],
  "supplement_conflicts": [
    {
      "id": "garlic_probiotics",
      "items": [
        "garlic",
        "probiotics"
      ],
      "type": "separate",
      "min_gap_hours": 2,
      "message": "大蒜精會殺死益生菌，兩者要隔2小時"
    },
    {
      "id": "calcium_iron",
      "items": [
        "calcium",
        "iron"
      ],
      "type": "separate",
      "min_gap_hours": 2,
      "message": "鈣和鐵會互搶吸收，請錯開2小時以上"
    },
    {
      "id": "multi_calcium",
      "items": [
        "multi_vit",
        "calcium"
      ],
      "type": "separate",
      "min_gap_hours": 2,
      "message": "綜合維他命常含鐵與鈣，建議與鈣片隔2小時"
    },
    {
      "id": "multi_iron",
      "items": [
        "multi_vit",
        "iron"
      ],
      "type": "separate",
      "min_gap_hours": 2,
      "message": "綜合維他命多含鈣與鐵，與鐵劑隔2小時並看總量"
    },
    {
      "id": "cod_liver_d3",
      "items": [
        "cod_liver",
        "vit_d3"
      ],
      "type": "overlap",
      "min_gap_hours": null,
      "message": "魚肝油已含維生素D，併吃留意總量上限"
    },
    {
      "id": "cod_liver_multi",
      "items": [
        "cod_liver",
        "multi_vit"
      ],
      "type": "overlap",
      "min_gap_hours": null,
      "message": "皆含脂溶性A與D，併吃留意別超量累積"
    },
    {
      "id": "multi_d3",
      "items": [
        "multi_vit",
        "vit_d3"
      ],
      "type": "overlap",
      "min_gap_hours": null,
      "message": "綜合維他命多含D3，併吃請留意每日總量"
    }
  ],
  "synergies": [
    {
      "id": "vitc_iron",
      "title": "維生素C＋鐵劑",
      "items": [
        "vit_c",
        "iron"
      ],
      "min_match": 2,
      "message": "維生素C可幫助鐵質吸收，適合一起吃",
      "pair_messages": {}
    },
    {
      "id": "bone_trio",
      "title": "鈣鎂D 搭配組合",
      "items": [
        "calcium",
        "vit_d3",
        "magnesium"
      ],
      "min_match": 2,
      "message": "鈣、D3、鎂常一起搭配補充，互相配合",
      "pair_messages": {
        "calcium+vit_d3": "維生素D可增進鈣吸收，兩者適合搭配",
        "magnesium+vit_d3": "D3與鎂常一起搭配補充，營養較均衡",
        "calcium+magnesium": "鈣與鎂常一起搭配補充，營養較均衡"
      }
    }
  ]
};
