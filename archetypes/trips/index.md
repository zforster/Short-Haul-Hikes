---
title: "{{ replace .File.ContentBaseName "-" " " | title }}"
description: ""
date: {{ .Date }}
draft: true
leave: "Fri evening"
depart: "London "
start: ""
finish: ""
nights: 2
distance_km:
ascent_m:
company: ""
gpx: "route.gpx"
countries: []     # e.g. "England", "Wales", "Austria"
regions: []
trails: []
stays: []          # e.g. "Pubs and inns", "Wild camp", "Bunkhouse", "Mountain huts"
lengths: []        # "1 night", "2 nights" or "3 nights"
transport: []      # "Train", "Car", "Plane"
plan:
  getting_there: ""
  getting_back: ""
  sleeping: ""
  food: ""
  maps: ""
  cost: ""
  tip: ""
---

Opening paragraph.

{{</* day n="1" title="" km="" */>}}

{{</* photo src="example.jpg" alt="" caption="" */>}}
