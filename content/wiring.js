/* Connection diagrams for equipment, plus links to makers' own wiring diagrams.
   The drawings live in content/wiring/ and show what connects to what, not terminals or real wire colors.
   Keys are "system/equipment-id". A link marked "partial" shows only part of the wiring. */
window.TG_WIRING = {
 "checked": "November 3, 2026",
 "byEquipment": {
  "hvac/rtu": {
   "diagrams": [
    {
     "file": "rooftop-unit-rtu",
     "title": "Rooftop unit (RTU)",
     "w": 1660,
     "h": 620
    }
   ],
   "links": [
    {
     "title": "Trane Voyager 3 unit schematic, sheet 10 (power and electric heat, 208/230 V)",
     "url": "https://elibrary.tranetechnologies.com/public/commercial-hvac/Literature/Wiring%20Diagrams/12134520_B_12132022.pdf",
     "note": "Drawing 12134520 10 B, released 13 Dec 2022",
     "state": "ok"
    }
   ]
  },
  "hvac/ahu": {
   "diagrams": [
    {
     "file": "air-handling-unit-ahu",
     "title": "Air handling unit (AHU)",
     "w": 1660,
     "h": 620
    }
   ],
   "links": [
    {
     "title": "Trane Odyssey air handler schematic (TWE, SZVAV / 2-speed fan, Symbio)",
     "url": "https://elibrary.tranetechnologies.com/public/commercial-hvac/Literature/Wiring%20Diagrams/1213-3270C_06032020.pdf",
     "note": "12133270 Rev C, released 23 Jun 2020",
     "state": "ok"
    }
   ]
  },
  "hvac/vav": {
   "diagrams": [
    {
     "file": "vav-box-controller",
     "title": "VAV box controller",
     "w": 1210,
     "h": 596
    },
    {
     "file": "damper-valve-actuator",
     "title": "Damper / valve actuator",
     "w": 1210,
     "h": 380
    }
   ],
   "links": [
    {
     "title": "Distech ECB-VAV installation guide: input, output and power wiring",
     "url": "https://docs-be.distech-controls.com/bundle/ECB-VAV_IG/raw/resource/enus/ECB-VAV_IG.pdf",
     "note": "ECB-VAV_IG_12_EN",
     "state": "ok"
    }
   ]
  },
  "hvac/boiler": {
   "diagrams": [
    {
     "file": "boiler",
     "title": "Boiler",
     "w": 1660,
     "h": 620
    }
   ],
   "links": [
    {
     "title": "Weil-McLain GOLD GV series 3: ladder diagram and schematic",
     "url": "https://www.weil-mclain.com/wp-content/uploads/GV_wiring_diagram_0.pdf",
     "note": "Section IXb, figures 23 and 24. Part 550-141-850/0699",
     "state": "ok"
    }
   ]
  },
  "hvac/chiller": {
   "diagrams": [
    {
     "file": "chiller",
     "title": "Chiller",
     "w": 1660,
     "h": 620
    }
   ],
   "links": [
    {
     "title": "Daikin Pathfinder AWV air-cooled screw chillers, field wiring diagrams",
     "url": "https://tahoeweb.daikinapplied.com/api/general/DownloadDocumentByName/media/IOM1242.pdf/",
     "note": "IOM 1242-10, Oct 2023. Figures 48, 49 and 58",
     "state": "ok"
    }
   ]
  },
  "hvac/tower": {
   "diagrams": [
    {
     "file": "cooling-tower",
     "title": "Cooling tower",
     "w": 1660,
     "h": 620
    }
   ],
   "links": [
    {
     "title": "Marley AIO control panel manual",
     "url": "https://spxcooling.com/wp-content/uploads/Z1079556.pdf",
     "note": "Z1079556, 10/2018. One-line diagram only; the real wiring diagram is inside the panel door",
     "state": "partial"
    }
   ]
  },
  "hvac/pump": {
   "diagrams": [
    {
     "file": "hvac-pump-3-phase",
     "title": "HVAC pump (3-phase)",
     "w": 1660,
     "h": 596
    }
   ],
   "links": [],
   "note": "No maker's diagram has been checked for this one yet. Look for the diagram inside the unit's door or panel."
  },
  "hvac/split": {
   "diagrams": [
    {
     "file": "split-system-condensing-unit-air-handler",
     "title": "Split system: condensing unit and air handler",
     "w": 1660,
     "h": 692
    }
   ],
   "links": [],
   "note": "No maker's diagram has been checked for this one yet. Look for the diagram inside the unit's door or panel."
  },
  "hvac/tstat": {
   "diagrams": [
    {
     "file": "thermostat",
     "title": "Thermostat",
     "w": 1210,
     "h": 572
    },
    {
     "file": "temperature-pressure-sensor",
     "title": "Temperature / pressure sensor",
     "w": 1210,
     "h": 404
    },
    {
     "file": "bas-field-controller",
     "title": "BAS field controller",
     "w": 1210,
     "h": 500
    }
   ],
   "links": [
    {
     "title": "Honeywell TB8220U VisionPRO installation instructions",
     "url": "https://assets.kele.com/Catalog/22%20Thermostats_Controllers/PDFs/TB8220%20Installation%20Sheet.pdf",
     "note": "62-3070 Rev 12-06, figures 7 to 17. Hosted by Kele",
     "state": "ok"
    },
    {
     "title": "Automated Logic duct thermistor and RTD probe spec",
     "url": "https://automatedlogic.com/en/media/ALC-20787%20Duct%20Thermistor%20and%20RTD%20Temp%20Probe_tcm702-230319.pdf",
     "note": "ALC-20787, 9/7/23. Has a wiring section; the figures were not confirmed",
     "state": "partial"
    },
    {
     "title": "Distech ECB-VAV installation guide: input, output and power wiring",
     "url": "https://docs-be.distech-controls.com/bundle/ECB-VAV_IG/raw/resource/enus/ECB-VAV_IG.pdf",
     "note": "ECB-VAV_IG_12_EN",
     "state": "ok"
    }
   ]
  },
  "hvac/exhaust": {
   "diagrams": [
    {
     "file": "three-phase-motor-connections",
     "title": "Three-phase motor connections",
     "w": 1660,
     "h": 500
    },
    {
     "file": "contactor-relay",
     "title": "Contactor / relay",
     "w": 1660,
     "h": 524
    }
   ],
   "links": [],
   "note": "No maker's diagram has been checked for this one yet. Look for the diagram inside the unit's door or panel."
  },
  "plumbing/wh": {
   "diagrams": [
    {
     "file": "commercial-electric-water-heater",
     "title": "Commercial electric water heater",
     "w": 1660,
     "h": 620
    }
   ],
   "links": [
    {
     "title": "Bradford White commercial electric water heater manual, wiring diagrams pages 10 to 17",
     "url": "https://blobanarus.blob.core.windows.net/bradfordwhitecorporation-bradfordwhitewaterheaters/CEHD-50-18-3C.pdf",
     "note": "238-51313-00G Rev 01/24. 3, 6 and 9 element contactor, 120/600 VAC control",
     "state": "ok"
    }
   ]
  },
  "plumbing/booster": {
   "diagrams": [
    {
     "file": "booster-duplex-pump-system",
     "title": "Booster / duplex pump system",
     "w": 1660,
     "h": 596
    }
   ],
   "links": [],
   "note": "No maker's diagram has been checked for this one yet. Look for the diagram inside the unit's door or panel."
  },
  "electrical/panel": {
   "diagrams": [
    {
     "file": "electrical-panelboard",
     "title": "Electrical panelboard",
     "w": 1660,
     "h": 500
    }
   ],
   "links": [
    {
     "title": "Square D NF and NFOM panelboards installation instructions",
     "url": "https://www.se.com/us/en/download/document/80043-741-03",
     "note": "80043-741-03 Rev 6, 28 Feb 2023. Lists typical wiring diagrams; the diagrams themselves were not confirmed",
     "state": "partial"
    }
   ]
  },
  "electrical/breaker": {
   "diagrams": [
    {
     "file": "electrical-panelboard",
     "title": "Electrical panelboard",
     "w": 1660,
     "h": 500
    }
   ],
   "links": [
    {
     "title": "Square D NF and NFOM panelboards installation instructions",
     "url": "https://www.se.com/us/en/download/document/80043-741-03",
     "note": "80043-741-03 Rev 6, 28 Feb 2023. Lists typical wiring diagrams; the diagrams themselves were not confirmed",
     "state": "partial"
    }
   ]
  },
  "electrical/xfmr": {
   "diagrams": [
    {
     "file": "dry-type-transformer-delta-to-wye",
     "title": "Dry-type transformer, delta to wye",
     "w": 1660,
     "h": 404
    }
   ],
   "links": [],
   "note": "No maker's diagram has been checked for this one yet. Look for the diagram inside the unit's door or panel."
  },
  "electrical/gen": {
   "diagrams": [
    {
     "file": "standby-generator-transfer-switch",
     "title": "Standby generator and transfer switch",
     "w": 1660,
     "h": 596
    }
   ],
   "links": [
    {
     "title": "Kohler generator wiring diagrams, 350 to 500REOZJ series",
     "url": "https://resources.kohler.com/power/kohler/industrial/pdf/tp6797.pdf",
     "note": "TP-6797 5/20g, pages 7 to 52",
     "state": "ok"
    }
   ]
  },
  "electrical/ats": {
   "diagrams": [
    {
     "file": "standby-generator-transfer-switch",
     "title": "Standby generator and transfer switch",
     "w": 1660,
     "h": 596
    }
   ],
   "links": [
    {
     "title": "Kohler generator wiring diagrams, 350 to 500REOZJ series",
     "url": "https://resources.kohler.com/power/kohler/industrial/pdf/tp6797.pdf",
     "note": "TP-6797 5/20g, pages 7 to 52",
     "state": "ok"
    }
   ]
  },
  "electrical/vfd": {
   "diagrams": [
    {
     "file": "variable-frequency-drive-vfd",
     "title": "Variable frequency drive (VFD)",
     "w": 1660,
     "h": 500
    }
   ],
   "links": [
    {
     "title": "Danfoss VLT HVAC Basic Drive FC 101 quick guide",
     "url": "https://manualmachine.com/danfoss/vlthvacbasicdrivefc101/21612505-quick-manual",
     "note": "MG18A422. Power terminals only, no control terminal diagram. Third-party host, not Danfoss",
     "state": "partial"
    }
   ]
  },
  "electrical/starter": {
   "diagrams": [
    {
     "file": "contactor-relay",
     "title": "Contactor / relay",
     "w": 1660,
     "h": 524
    },
    {
     "file": "three-phase-motor-connections",
     "title": "Three-phase motor connections",
     "w": 1660,
     "h": 500
    }
   ],
   "links": [],
   "note": "No maker's diagram has been checked for this one yet. Look for the diagram inside the unit's door or panel."
  },
  "electrical/lighting": {
   "diagrams": [
    {
     "file": "lighting-control-panel",
     "title": "Lighting control panel",
     "w": 1210,
     "h": 500
    },
    {
     "file": "led-driver-0-10-v-dimming",
     "title": "LED driver, 0-10 V dimming",
     "w": 1210,
     "h": 500
    }
   ],
   "links": [
    {
     "title": "WattStopper LP8 lighting control panel installation and wiring reference",
     "url": "https://default.assets-hunzicker-prod.roccommercecloud.com/assets%2Fd4c5a7a4c00886ecb68c105d2ef77b91%2FWattStopper_LP8S8G115_Installation_Manual.pdf",
     "note": "No. 24278, 08/25 Rev 3. Hosted on a Legrand commerce CDN",
     "state": "ok"
    },
    {
     "title": "Philips CertaDrive 31 W 0-10 V LED driver datasheet",
     "url": "https://images.philips.com/is/content/PhilipsConsumer/PDFDownloads/United%20States/ODLI20170829_001_UPD_en_US_CertaDrive_31W_0_68A_CI031C068V045CNN2_PAd-1731DS.pdf",
     "note": "07/17. Has a wiring diagram heading; the diagram itself was not readable",
     "state": "partial"
    }
   ]
  },
  "fire/facp": {
   "diagrams": [
    {
     "file": "fire-alarm-control-panel",
     "title": "Fire alarm control panel",
     "w": 1660,
     "h": 692
    }
   ],
   "links": [
    {
     "title": "Mircom FX-400 installation and operation manual: SLC, NAC, power and field wiring",
     "url": "https://mircom.com/wp-content/uploads/product_documents/LT-6671-FX-400-Installation-Manual.pdf",
     "note": "LT-6671 Rev 1, Nov 2021",
     "state": "ok"
    }
   ]
  },
  "fire/pump": {
   "diagrams": [
    {
     "file": "electric-fire-pump",
     "title": "Electric fire pump",
     "w": 1660,
     "h": 500
    }
   ],
   "links": [],
   "note": "No maker's diagram has been checked for this one yet. Look for the diagram inside the unit's door or panel."
  }
 }
};
