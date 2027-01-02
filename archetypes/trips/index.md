---
title: "{{ replace .File.ContentBaseName "-" " " | title }}"
linkTitle: ""   # short title for the page heading and cards; title is the longer one Google and the browser tab show
card_title: ""   # optional shorter title for trip cards, under ~30 characters
description: ""
date: {{ .Date }}
draft: true
start: ""
finish: ""
nights: 2
distance_km:
ascent_m:
hiking_time: ""    # "About 2 hours up", "6 to 8 hours a day"
difficulty: ""     # "Easy", "Moderate" or "Challenging"
gpx: "route.gpx"
countries: []     # e.g. "England", "Wales", "Austria"
regions: []
stays: []          # e.g. "Pubs and inns", "Wild camp", "Bunkhouse", "Mountain huts"
lengths: []        # "1 night", "2 nights" or "3 nights"
transport: []      # "Train", "Car", "Plane"
plan:
  best_time: ""      # months it works, and what changes outside them
  getting_there: ""
  getting_back: ""
  sleeping: ""
  food: ""
  kit: ""            # the few things this trip specifically needs
  maps: ""
  cost: ""
  tip: ""
---

Opening paragraph: what the trip is and who it suits.

## Getting there

## The route


{{</* day n="1" title="" km="" */>}}

{{</* photo src="example.jpg" alt="" caption="" */>}}
