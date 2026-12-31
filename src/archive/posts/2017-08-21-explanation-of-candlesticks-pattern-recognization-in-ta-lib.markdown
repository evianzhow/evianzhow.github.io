---
layout: post
description: "A reference matching TA-Lib’s CDL functions to candlestick patterns, with the conditions each function checks in the TA-Lib 0.4 source code."
title: Candlestick Pattern Recognition in TA-Lib Explained
date: '2017-08-21 12:48:34'
permalink: "/explanation-of-candlesticks-pattern-recognization-in-ta-lib/"
tags:
- ta-lib
- candlesticks
- machine-translated
---

While using [TA-Lib](http://ta-lib.org/index.html), I needed its [candlestick](https://zh.wikipedia.org/wiki/K线) pattern recognition functions. Language differences make it difficult for many Chinese quantitative developers to match familiar candlestick terminology to TA-Lib's CDL-prefixed functions. After carefully consulting [Japanese Candlestick Charting Techniques](https://item.jd.com/10090445.html), online terminology, and source code comments, I compiled descriptions of the patterns corresponding to each function, including the specific conditions used by the implementation. This is a long article, so I suggest reading it like technical documentation.

> I use the TA-Lib 0.4 source code here. If it has been updated, refer to the latest version's documentation.

In interpreting and translating the conditions, I aimed for fidelity, clarity, and elegance, but errors are still possible. Please point them out in the comments.

Index:

- [Two Crows](#twocrows)
- [Three Black Crows](#threeblackcrows)
- [Three Inside Up / Down](#threeinsideupdown)
- [Three-Line Strike](#threelinestrike)
- [Three Outside Up / Down](#threeoutsideupdown)
- [Three Stars In The South](#threestarsinthesouth)
- [Three Advancing White Soldiers](#threeadvancingwhitesoldiers)
- [Abandoned Baby](#abandonedbaby)
- [Advance Block](#advanceblock)
- [Belt-hold](#belthold)
- [Breakaway](#breakaway)
- [Closing Marubozu](#closingmarubozu)
- [Concealing Baby Swallow](#concealingbabyswallow)
- [Counterattack](#counterattack)
- [Dark Cloud Cover](#darkcloudcover)
- [Doji](#doji)
- [Doji Star](#dojistar)
- [Dragonfly Doji](#dragonflydoji)
- [Engulfing Pattern](#engulfingpattern)
- [Evening Doji Star](#eveningdojistar)
- [Evening Star](#eveningstar)
- [Up / Down-gap Side-by-side White Lines](#updowngapsidebysidewhitelines)
- [Gravestone Doji](#gravestonedoji)
- [Hammer](#hammer)
- [Hanging Man](#hangingman)
- [Harami Pattern](#haramipattern)
- [Harami Cross Pattern](#haramicrosspattern)
- [High-Wave Candle](#highwavecandle)
- [Hikkake Pattern](#hikkakepattern)
- [Modified Hikkake Pattern](#modifiedhikkakepattern)
- [Homing Pigeon](#homingpigeon)
- [Identical Three Crows](#identicalthreecrows)
- [In-Neck Pattern](#inneckpattern)
- [Inverted Hammer](#invertedhammer)
- [Kicking](#kicking)
- [Kicking - Bull / Bear determined by the longer Marubozu](#kickingbullbeardeterminedbythelongermarubozu)
- [Ladder Bottom](#ladderbottom)
- [Long Legged Doji](#longleggeddoji)
- [Long Line Candle](#longlinecandle)
- [Marubozu](#marubozu)
- [Matching Low](#matchinglow)
- [Mat Hold](#mathold)
- [Morning Doji Star](#morningdojistar)
- [Morning Star](#morningstar)
- [On-Neck Pattern](#onneckpattern)
- [Piercing Pattern](#piercingpattern)
- [Rickshaw Man](#rickshawman)
- [Rising / Falling Three Methods](#risingfallingthreemethods)
- [Separating Lines](#separatinglines)
- [Shooting Star](#shootingstar)
- [Short Line Candle](#shortlinecandle)
- [Spinning Top](#spinningtop)
- [Stalled Pattern](#stalledpattern)
- [Stick Sandwich](#sticksandwich)
- [Takuri (Dragonfly Doji with very long lower shadow)](#takuridragonflydojiwithverylonglowershadow)
- [Tasuki Gap](#tasukigap)
- [Thrusting Pattern](#thrustingpattern)
- [Tristar Pattern](#tristarpattern)
- [Unique 3 River](#uniqueriver)
- [Upside Gap Two Crows](#upsidegaptwocrows)
- [Upside / Downside Gap Three Methods](#upsidedownsidegapthreemethods)

Two Crows
------

- Function prototype: integer = CDL2CROWS(open, high, low, close)
- Signal: bearish
- Pattern: reversal
- Definition: The first day is a strong white real body; the second is a black candle whose real body gaps away from the first. The third is a black candle that opens within the second body and closes within the first. This reversal is meaningful only in a clear uptrend.
- Minimum number of candles: 3
- Output: -100 to -1, with smaller values indicating greater certainty of the pattern
- Source file: `src/ta_func/ta_CDL2CROWS.c`

Key source excerpt:
```
/* Proceed with the calculation for the requested range.
    * Must have:
    * - first candle: long white candle
    * - second candle: black real body
    * - gap between the first and the second candle's real bodies
    * - third candle: black candle that opens within the second real body and closes within the first real body
    * The meaning of "long" is specified with TA_SetCandleSettings
    * outInteger is negative (-1 to -100): two crows is always bearish; 
    * the user should consider that two crows is significant when it appears in an uptrend, while this function 
    * does not consider the trend
    */
```

Three Black Crows
------

- Function prototype: integer = CDL3BLACKCROWS(open, high, low, close)
- Signal: bearish
- Pattern: reversal
- Definition: Three descending black candles close at or near their lows and open within the previous real body. The first black candle closes below the high of the preceding white candle. This reversal is meaningful only at high price levels or after a well-developed advance.
- Minimum number of candles: 3
- Output: -100 to -1, with smaller values indicating greater certainty of the pattern
- Source file: `src/ta_func/ta_CDL3BLACKCROWS.c`

Key source excerpt:
```
/* Proceed with the calculation for the requested range.
    * Must have:
    * - three consecutive and declining black candlesticks
    * - each candle must have no or very short lower shadow
    * - each candle after the first must open within the prior candle's real body
    * - the first candle's close should be under the prior white candle's high
    * The meaning of "very short" is specified with TA_SetCandleSettings
    * outInteger is negative (-1 to -100): three black crows is always bearish; 
    * the user should consider that 3 black crows is significant when it appears after a mature advance or at high levels, 
    * while this function does not consider it
    */
```

Three Inside Up / Down
------

- Function prototype: integer = CDL3INSIDE(open, high, low, close)
- Signal: bullish (bearish)
- Pattern: reversal
- Definition: Three inside up (down): the first day has a weak black (strong white) body; the second has a short body completely engulfed by the first; the third closes above (below) the first candle's open. This reversal is meaningful only in a clear downtrend (uptrend).
- Minimum number of candles: 3
- Output: 1 to 100, with larger values indicating greater certainty of a bullish pattern; -100 to -1, with smaller values indicating greater certainty of a bearish pattern
- Source file: `src/ta_func/ta_CDL3INSIDE.c`

Key source excerpt:
```
/* Proceed with the calculation for the requested range.
    * Must have:
    * - first candle: long white (black) real body
    * - second candle: short real body totally engulfed by the first
    * - third candle: black (white) candle that closes lower (higher) than the first candle's open
    * The meaning of "short" and "long" is specified with TA_SetCandleSettings
    * outInteger is positive (1 to 100) for the three inside up or negative (-1 to -100) for the three inside down; 
    * the user should consider that a three inside up is significant when it appears in a downtrend and a three inside
    * down is significant when it appears in an uptrend, while this function does not consider the trend
    */
```

Three-Line Strike
------

- Function prototype: integer = CDL3LINESTRIKE(open, high, low, close)
- Signal: bullish (bearish)
- Pattern: continuation
- Definition: Bullish (bearish) three-line strike: the first three candles form three white soldiers (three black crows); the fourth opens above (below) the third close, and the fifth forms a weak black (strong white) body and closes below (above) the first open. This reversal is meaningful only in a trend matching the first three candles.
- Minimum number of candles: 4
- Output: 1 to 100, with larger values indicating greater certainty of a bullish pattern; -100 to -1, with smaller values indicating greater certainty of a bearish pattern
- Source file: `src/ta_func/ta_CDL3LINESTRIKE.c`

Key source excerpt:
```
/* Proceed with the calculation for the requested range.
    * Must have:
    * - three white soldiers (three black crows): three white (black) candlesticks with consecutively higher (lower) closes,
    * each opening within or near the previous real body
    * - fourth candle: black (white) candle that opens above (below) prior candle's close and closes below (above) 
    * the first candle's open
    * The meaning of "near" is specified with TA_SetCandleSettings;
    * outInteger is positive (1 to 100) when bullish or negative (-1 to -100) when bearish;
    * the user should consider that 3-line strike is significant when it appears in a trend in the same direction of
    * the first three candles, while this function does not consider it
    */
```

Three Outside Up / Down
------

- Function prototype: integer = CDL3OUTSIDE(open, high, low, close)
- Signal: bullish (bearish)
- Pattern: reversal
- Definition: Three outside up (down): a black (white) first candle is completely engulfed by the second real body; the third continues the second day's movement and closes above (below) it. This reversal is meaningful only in a clear downtrend (uptrend).
- Minimum number of candles: 3
- Output: 1 to 100, with larger values indicating greater certainty of a bullish pattern; -100 to -1, with smaller values indicating greater certainty of a bearish pattern
- Source file: `src/ta_func/ta_CDL3OUTSIDE.c`

Key source excerpt:
```
/* Proceed with the calculation for the requested range.
    * Must have:
    * - first: black (white) real body
    * - second: white (black) real body that engulfs the prior real body
    * - third: candle that closes higher (lower) than the second candle
    * outInteger is positive (1 to 100) for the three outside up or negative (-1 to -100) for the three outside down;
    * the user should consider that a three outside up must appear in a downtrend and three outside down must appear
    * in an uptrend, while this function does not consider it
    */
```

Three Stars In The South
------

- Function prototype: integer = CDL3STARSINSOUTH(open, high, low, close)
- Signal: bullish
- Pattern: reversal
- Definition: The first candle is a weak black candle with a long lower shadow. The second opens above the first close but no higher than its high, reaches a low between the first low and close, and closes with a long lower shadow. The third is a black marubozu completely engulfed by the second candle's range. This reversal is meaningful only in a clear downtrend.
- Minimum number of candles: 3
- Output: 1 to 100, with larger values indicating greater certainty of the pattern
- Source file: `src/ta_func/ta_CDL3STARSINSOUTH.c`

Key source excerpt:
```
/* Proceed with the calculation for the requested range.
    * Must have:
    * - first candle: long black candle with long lower shadow
    * - second candle: smaller black candle that opens higher than prior close but within prior candle's range 
    *   and trades lower than prior close but not lower than prior low and closes off of its low (it has a shadow)
    * - third candle: small black marubozu (or candle with very short shadows) engulfed by prior candle's range
    * The meanings of "long body", "short body", "very short shadow" are specified with TA_SetCandleSettings;
    * outInteger is positive (1 to 100): 3 stars in the south is always bullish;
    * the user should consider that 3 stars in the south is significant when it appears in downtrend, while this function 
    * does not consider it
    */
```

Three Advancing White Soldiers
------

- Function prototype: integer = CDL3WHITESOLDIERS(open, high, low, close)
- Signal: bullish
- Pattern: reversal
- Definition: Three consecutive white candles each open within the prior white body and close at or near the day's high. To distinguish them from advance block, none should be significantly shorter than its predecessor. This reversal is meaningful only in a clear downtrend.
- Minimum number of candles: 3
- Output: 1 to 100, with larger values indicating greater certainty of the pattern
- Source file: `src/ta_func/ta_CDL3WHITESOLDIERS.c`

Key source excerpt:
```
/* Proceed with the calculation for the requested range.
    * Must have:
    * - three white candlesticks with consecutively higher closes
    * - Greg Morris wants them to be long, Steve Nison doesn't; anyway they should not be short
    * - each candle opens within or near the previous white real body 
    * - each candle must have no or very short upper shadow
    * - to differentiate this pattern from advance block, each candle must not be far shorter than the prior candle
    * The meanings of "not short", "very short shadow", "far" and "near" are specified with TA_SetCandleSettings;
    * here the 3 candles must be not short, if you want them to be long use TA_SetCandleSettings on BodyShort;
    * outInteger is positive (1 to 100): advancing 3 white soldiers is always bullish;
    * the user should consider that 3 white soldiers is significant when it appears in downtrend, while this function 
    * does not consider it
    */
```

Abandoned Baby
------

- Function prototype: integer = CDLABANDONEDBABY(open, high, low, close, penetration=0)
- Signal: bullish (bearish)
- Pattern: reversal
- Definition: Bullish (bearish) abandoned baby: the first candle is weak black (strong white); the second is a doji that gaps below (above) the first low (high) without overlapping its range. The third is strong white (weak black), closes within the first body, and gaps above (below) the doji without overlapping its range. This reversal is meaningful only in a clear trend.
- Minimum number of candles: 3
- Output: 1 to 100, with larger values indicating greater certainty of a bullish pattern; -100 to -1, with smaller values indicating greater certainty of a bearish pattern
- Source file: `src/ta_func/ta_CDLABANDONEDBABY.c`

Key source excerpt:
```
/* Proceed with the calculation for the requested range.
    * Must have:
    * - first candle: long white (black) real body
    * - second candle: doji
    * - third candle: black (white) real body that moves well within the first candle's real body
    * - upside (downside) gap between the first candle and the doji (the shadows of the two candles don't touch)
    * - downside (upside) gap between the doji and the third candle (the shadows of the two candles don't touch)
    * The meaning of "doji" and "long" is specified with TA_SetCandleSettings
    * The meaning of "moves well within" is specified with optInPenetration and "moves" should mean the real body should
    * not be short ("short" is specified with TA_SetCandleSettings) - Greg Morris wants it to be long, someone else want
    * it to be relatively long
    * outInteger is positive (1 to 100) when it's an abandoned baby bottom or negative (-1 to -100) when it's 
    * an abandoned baby top; the user should consider that an abandoned baby is significant when it appears in 
    * an uptrend or downtrend, while this function does not consider the trend
    */
```

Advance Block
------

- Function prototype: integer = CDLADVANCEBLOCK(open, high, low, close)
- Signal: bearish
- Pattern: reversal
- Definition: The pattern meets the definition of three white soldiers, with each candle opening within or near the previous body. The first has a short or nonexistent upper shadow. The second and third, or only the third, show significant weakening through progressively smaller bodies and relatively longer upper shadows. This reversal is meaningful only in a clear uptrend.
- Minimum number of candles: 3
- Output: -100 to -1, with smaller values indicating greater certainty of the pattern
- Source file: `src/ta_func/ta_CDLADVANCEBLOCK.c`

Key source excerpt:
```
/* Proceed with the calculation for the requested range.
    * Must have:
    * - three white candlesticks with consecutively higher closes
    * - each candle opens within or near the previous white real body 
    * - first candle: long white with no or very short upper shadow (a short shadow is accepted too for more flexibility)
    * - second and third candles, or only third candle, show signs of weakening: progressively smaller white real bodies 
    * and/or relatively long upper shadows; see below for specific conditions
    * The meanings of "long body", "short shadow", "far" and "near" are specified with TA_SetCandleSettings;
    * outInteger is negative (-1 to -100): advance block is always bearish;
    * the user should consider that advance block is significant when it appears in uptrend, while this function 
    * does not consider it
    */
```

Belt-hold
------

- Function prototype: integer = CDLBELTHOLD(open, high, low, close)
- Signal: bullish (bearish)
- Pattern: reversal
- Definition: Bullish (bearish) belt-hold: a strong white (weak black) candle opens at the day's low (high), or has only a very short lower (upper) shadow, after which the market rises (falls).
- Minimum number of candles: 1
- Output: 1 to 100, with larger values indicating greater certainty of a bullish pattern; -100 to -1, with smaller values indicating greater certainty of a bearish pattern
- Source file: `src/ta_func/ta_CDLBELTHOLD.c`

Key source excerpt:
```
/* Proceed with the calculation for the requested range.
    * Must have:
    * - long white (black) real body
    * - no or very short lower (upper) shadow
    * The meaning of "long" and "very short" is specified with TA_SetCandleSettings
    * outInteger is positive (1 to 100) when white (bullish), negative (-1 to -100) when black (bearish)
    */
```

Breakaway
------

- Function prototype: integer = CDLBREAKAWAY(open, high, low, close)
- Signal: bullish (bearish)
- Pattern: reversal
- Definition: Bullish (bearish) breakaway: a weak black (strong white) first candle is followed by three candles with progressively lower (higher) highs and lows, gapping down (up) from the first body. The middle candle may be either color; the other two are black (white). On the fifth day a strong white (weak black) candle fills the gap. This reversal is meaningful only in a trend opposite the final candle.
- Minimum number of candles: 5
- Output: 1 to 100, with larger values indicating greater certainty of a bullish pattern; -100 to -1, with smaller values indicating greater certainty of a bearish pattern
- Source file: `src/ta_func/ta_CDLBREAKAWAY.c`

Key source excerpt:
```
/* Proceed with the calculation for the requested range.
    * Must have:
    * - first candle: long black (white)
    * - second candle: black (white) day whose body gaps down (up)
    * - third candle: black or white day with lower (higher) high and lower (higher) low than prior candle's
    * - fourth candle: black (white) day with lower (higher) high and lower (higher) low than prior candle's
    * - fifth candle: white (black) day that closes inside the gap, erasing the prior 3 days
    * The meaning of "long" is specified with TA_SetCandleSettings
    * outInteger is positive (1 to 100) when bullish or negative (-1 to -100) when bearish;
    * the user should consider that breakaway is significant in a trend opposite to the last candle, while this 
    * function does not consider it
    */
```

Closing Marubozu
------

- Function prototype: integer = CDLCLOSINGMARUBOZU(open, high, low, close)
- Signal: bullish (bearish)
- Pattern: reversal
- Definition: See belt-hold.
- Minimum number of candles: 1
- Output: 1 to 100, with larger values indicating greater certainty of a bullish pattern; -100 to -1, with smaller values indicating greater certainty of a bearish pattern
- Source file: `src/ta_func/ta_CDLCLOSINGMARUBOZU.c`

Key source excerpt:
```
/* Proceed with the calculation for the requested range.
    * Must have:
    * - long white (black) real body
    * - no or very short upper (lower) shadow
    * The meaning of "long" and "very short" is specified with TA_SetCandleSettings
    * outInteger is positive (1 to 100) when white (bullish), negative (-1 to -100) when black (bearish)
    */
```

Concealing Baby Swallow
------

- Function prototype: integer = CDLCONCEALBABYSWALL(open, high, low, close)
- Signal: bullish
- Pattern: reversal
- Definition: The first two days are long black marubozu candles. The third opens with a downward gap but closes with a long upper shadow that penetrates the previous body. The fourth is also a weak black candle but completely engulfs the prior candle's range. This reversal is meaningful only in a clear downtrend.
- Minimum number of candles: 4
- Output: 1 to 100, with larger values indicating greater certainty of the pattern
- Source file: `src/ta_func/ta_CDLCONCEALBABYSWALL.c`

Key source excerpt:
```
/* Proceed with the calculation for the requested range.
    * Must have:
    * - first candle: black marubozu (very short shadows)
    * - second candle: black marubozu (very short shadows)
    * - third candle: black candle that opens gapping down but has an upper shadow that extends into the prior body
    * - fourth candle: black candle that completely engulfs the third candle, including the shadows
    * The meanings of "very short shadow" are specified with TA_SetCandleSettings;
    * outInteger is positive (1 to 100): concealing baby swallow is always bullish;
    * the user should consider that concealing baby swallow is significant when it appears in downtrend, while 
    * this function does not consider it
    */
```

Counterattack
------

- Function prototype: integer = CDLCOUNTERATTACK(open, high, low, close)
- Signal: bullish (bearish)
- Pattern: other
- Definition: Bullish (bearish) counterattack resembles piercing (dark cloud cover), but the second white (black) candle rises (falls) only to the prior close. This pattern is meaningful only in a clear trend.
- Minimum number of candles: 2
- Output: 1 to 100, with larger values indicating greater certainty of a bullish pattern; -100 to -1, with smaller values indicating greater certainty of a bearish pattern
- Source file: `src/ta_func/ta_CDLCOUNTERATTACK.c`

Key source excerpt:
```
/* Proceed with the calculation for the requested range.
    * Must have:
    * - first candle: long black (white)
    * - second candle: long white (black) with close equal to the prior close
    * The meaning of "equal" and "long" is specified with TA_SetCandleSettings
    * outInteger is positive (1 to 100) when bullish or negative (-1 to -100) when bearish;
    * the user should consider that counterattack is significant in a trend, while this function does not consider it
    */
```

Dark Cloud Cover
------

- Function prototype: integer = CDLDARKCLOUDCOVER(open, high, low, close)
- Signal: bearish
- Pattern: reversal
- Definition: The first day is a strong white body. The second opens above the first high but closes within the first body. Note: Greg Morris expects the close below the midpoint of the first body. This reversal is meaningful only in a clear uptrend.
- Minimum number of candles: 2
- Output: -100 to -1, with smaller values indicating greater certainty of the pattern
- Source file: `src/ta_func/ta_CDLDARKCLOUDCOVER.c`

Key source excerpt:
```
/* Proceed with the calculation for the requested range.
    * Must have:
    * - first candle: long white candle
    * - second candle: black candle that opens above previous day high and closes within previous day real body; 
    * Greg Morris wants the close to be below the midpoint of the previous real body
    * The meaning of "long" is specified with TA_SetCandleSettings, the penetration of the first real body is specified
    * with optInPenetration
    * outInteger is negative (-1 to -100): dark cloud cover is always bearish
    * the user should consider that a dark cloud cover is significant when it appears in an uptrend, while 
    * this function does not consider it
    */
```

Doji
------

- Function prototype: integer = CDLDOJI(open, high, low, close)
- Signal: indeterminate
- Pattern: reversal or continuation
- Definition: A candle with a small real body. A doji alone is neither bullish nor bearish.
- Minimum number of candles: 1
- Output: 1 to 100, with larger values indicating greater certainty of the pattern
- Source file: `src/ta_func/ta_CDLDOJI.c`

Key source excerpt:
```
/* Proceed with the calculation for the requested range.
    *
    * Must have:
    * - open quite equal to close
    * How much can be the maximum distance between open and close is specified with TA_SetCandleSettings
    * outInteger is always positive (1 to 100) but this does not mean it is bullish: doji shows uncertainty and it is
    * neither bullish nor bearish when considered alone
    */
```

Doji Star
------

- Function prototype: integer = CDLDOJISTAR(open, high, low, close)
- Signal: bullish (bearish)
- Pattern: reversal
- Definition: Bullish (bearish) doji star: the first day has a strong white (weak black) body; the second opens above (below) the first high (low) and closes as a doji star. This reversal is meaningful only in a clear downtrend (uptrend).
- Minimum number of candles: 2
- Output: 1 to 100, with larger values indicating greater certainty of a bullish pattern; -100 to -1, with smaller values indicating greater certainty of a bearish pattern
- Source file: `src/ta_func/ta_CDLDOJISTAR.c`

Key source excerpt:
```
/* Proceed with the calculation for the requested range.
    * Must have:
    * - first candle: long real body
    * - second candle: star (open gapping up in an uptrend or down in a downtrend) with a doji
    * The meaning of "doji" and "long" is specified with TA_SetCandleSettings
    * outInteger is positive (1 to 100) when bullish or negative (-1 to -100) when bearish; 
    * it's defined bullish when the long candle is white and the star gaps up, bearish when the long candle 
    * is black and the star gaps down; the user should consider that a doji star is bullish when it appears 
    * in an uptrend and it's bearish when it appears in a downtrend, so to determine the bullishness or 
    * bearishness of the pattern the trend must be analyzed
    */
```

Dragonfly Doji
------

- Function prototype: integer = CDLDRAGONFLYDOJI(open, high, low, close)
- Signal: indeterminate
- Pattern: reversal
- Definition: A doji with a very short or nonexistent upper shadow and a sufficiently long lower shadow to distinguish it from other doji variants. A dragonfly doji is not inherently bullish; assess it in the context of the prior trend.
- Minimum number of candles: 1
- Output: 1 to 100, with larger values indicating greater certainty of the pattern
- Source file: `src/ta_func/ta_CDLDRAGONFLYDOJI.c`

Key source excerpt:
```
/* Proceed with the calculation for the requested range.
    *
    * Must have:
    * - doji body
    * - open and close at the high of the day = no or very short upper shadow
    * - lower shadow (to distinguish from other dojis, here lower shadow should not be very short)
    * The meaning of "doji" and "very short" is specified with TA_SetCandleSettings
    * outInteger is always positive (1 to 100) but this does not mean it is bullish: dragonfly doji must be considered
    * relatively to the trend
    */
```

Engulfing Pattern
------

- Function prototype: integer = CDLENGULFING(open, high, low, close)
- Signal: bullish (bearish)
- Pattern: reversal
- Definition: Bullish (bearish) engulfing: the first candle is black (white); the second is white (black), and its real body covers the first body, though it need not engulf the shadows. This reversal is meaningful only in a clear downtrend (uptrend).

- Minimum number of candles: 2
- Output: 1 to 100, with larger values indicating greater certainty of a bullish pattern; -100 to -1, with smaller values indicating greater certainty of a bearish pattern
- Source file: `src/ta_func/ta_CDLENGULFING.c`

Key source excerpt:
```
/* Proceed with the calculation for the requested range.
    * Must have:
    * - first: black (white) real body
    * - second: white (black) real body that engulfs the prior real body
    * outInteger is positive (1 to 100) when bullish or negative (-1 to -100) when bearish;
    * the user should consider that an engulfing must appear in a downtrend if bullish or in an uptrend if bearish,
    * while this function does not consider it
    */
```

Evening Doji Star
------

- Function prototype: integer = CDLEVENINGDOJISTAR(open, high, low, close, penetration=0)
- Signal: bearish
- Pattern: reversal
- Definition: An evening star whose second candle is a doji. This reversal is meaningful only in a clear uptrend.
- Minimum number of candles: 3
- Output: -100 to -1, with smaller values indicating greater certainty of the pattern
- Source file: `src/ta_func/ta_CDLEVENINGDOJISTAR.c`

Key source excerpt:
```
/* Proceed with the calculation for the requested range.
    * Must have:
    * - first candle: long white real body
    * - second candle: doji gapping up
    * - third candle: black real body that moves well within the first candle's real body
    * The meaning of "doji" and "long" is specified with TA_SetCandleSettings
    * The meaning of "moves well within" is specified with optInPenetration and "moves" should mean the real body should
    * not be short ("short" is specified with TA_SetCandleSettings) - Greg Morris wants it to be long, someone else want
    * it to be relatively long
    * outInteger is negative (-1 to -100): evening star is always bearish; 
    * the user should consider that an evening star is significant when it appears in an uptrend, 
    * while this function does not consider the trend
    */
```

Evening Star
------

- Function prototype: integer = CDLEVENINGSTAR(open, high, low, close, penetration=0)
- Signal: bearish
- Pattern: reversal
- Definition: The first day has a strong white body; the second opens with an upward gap, does not fill it, and closes as a small-bodied star. The third is a black candle that closes inside the first body. This reversal is meaningful only in a clear uptrend.
- Minimum number of candles: 3
- Output: -100 to -1, with smaller values indicating greater certainty of the pattern
- Source file: `src/ta_func/ta_CDLEVENINGSTAR.c`

Key source excerpt:
```
/* Proceed with the calculation for the requested range.
    * Must have:
    * - first candle: long white real body
    * - second candle: star (short real body gapping up)
    * - third candle: black real body that moves well within the first candle's real body
    * The meaning of "short" and "long" is specified with TA_SetCandleSettings
    * The meaning of "moves well within" is specified with optInPenetration and "moves" should mean the real body should
    * not be short ("short" is specified with TA_SetCandleSettings) - Greg Morris wants it to be long, someone else want
    * it to be relatively long
    * outInteger is negative (-1 to -100): evening star is always bearish; 
    * the user should consider that an evening star is significant when it appears in an uptrend, 
    * while this function does not consider the trend
    */
```

Up / Down-gap Side-by-side White Lines
------

- Function prototype: integer = CDLGAPSIDESIDEWHITE(open, high, low, close)
- Signal: bullish (bearish)
- Pattern: continuation
- Definition: Up-gap (down-gap) side-by-side white lines: the second day is a white candle with an upward (downward) gap. The third candle is similar in length, opens and closes at similar prices, and does not fill the gap. This continuation is meaningful only in a clear trend.
- Minimum number of candles: 2
- Output: 1 to 100, with larger values indicating greater certainty of a bullish pattern; -100 to -1, with smaller values indicating greater certainty of a bearish pattern
- Source file: `src/ta_func/ta_CDLGAPSIDESIDEWHITE.c`

Key source excerpt:
```
/* Proceed with the calculation for the requested range.
    * Must have:
    * - upside or downside gap (between the bodies)
    * - first candle after the window: white candlestick
    * - second candle after the window: white candlestick with similar size (near the same) and about the same 
    *   open (equal) of the previous candle
    * - the second candle does not close the window
    * The meaning of "near" and "equal" is specified with TA_SetCandleSettings
    * outInteger is positive (1 to 100) or negative (-1 to -100): the user should consider that upside 
    * or downside gap side-by-side white lines is significant when it appears in a trend, while this function 
    * does not consider the trend
    */
```

Gravestone Doji
------

- Function prototype: integer = CDLGRAVESTONEDOJI(open, high, low, close)
- Signal: indeterminate
- Pattern: other
- Definition: A doji with a very short or nonexistent lower shadow and a sufficiently long upper shadow to distinguish it from other doji variants. It is not inherently bullish; assess it in the context of the prior trend.
- Minimum number of candles: 1
- Output: 1 to 100, with larger values indicating greater certainty of the pattern
- Source file: `src/ta_func/ta_CDLGRAVESTONEDOJI.c`

Key source excerpt:
```
/* Proceed with the calculation for the requested range.
    *
    * Must have:
    * - doji body
    * - open and close at the low of the day = no or very short lower shadow
    * - upper shadow (to distinguish from other dojis, here upper shadow should not be very short)
    * The meaning of "doji" and "very short" is specified with TA_SetCandleSettings
    * outInteger is always positive (1 to 100) but this does not mean it is bullish: gravestone doji must be considered
    * relatively to the trend
    */
```

Hammer
------

- Function prototype: integer = CDLHAMMER(open, high, low, close)
- Signal: bullish
- Pattern: reversal
- Definition: The body is at the top of the price range, with a very short or nonexistent upper shadow and a long lower shadow; the body is near or below the previous candle's low. This reversal appears only in a clear downtrend.
- Minimum number of candles: 1
- Output: 1 to 100, with larger values indicating greater certainty of the pattern
- Source file: `src/ta_func/ta_CDLHAMMER.c`

Key source excerpt:
```
/* Proceed with the calculation for the requested range.
    * Must have:
    * - small real body
    * - long lower shadow
    * - no, or very short, upper shadow
    * - body below or near the lows of the previous candle
    * The meaning of "short", "long" and "near the lows" is specified with TA_SetCandleSettings;
    * outInteger is positive (1 to 100): hammer is always bullish;
    * the user should consider that a hammer must appear in a downtrend, while this function does not consider it
    */
```

Hanging Man
------

- Function prototype: integer = CDLHANGINGMAN(open, high, low, close)
- Signal: bearish
- Pattern: reversal
- Definition: The body is at the top of the price range, with a very short or nonexistent upper shadow and a long lower shadow; the body is near or above the previous candle's high. This reversal appears only in a clear uptrend.
- Minimum number of candles: 1
- Output: -100 to -1, with smaller values indicating greater certainty of the pattern
- Source file: `src/ta_func/ta_CDLHANGINGMAN.c`

Key source excerpt:
```
/* Proceed with the calculation for the requested range.
    * Must have:
    * - small real body
    * - long lower shadow
    * - no, or very short, upper shadow
    * - body above or near the highs of the previous candle
    * The meaning of "short", "long" and "near the highs" is specified with TA_SetCandleSettings;
    * outInteger is negative (-1 to -100): hanging man is always bearish;
    * the user should consider that a hanging man must appear in an uptrend, while this function does not consider it
    */
```

Harami Pattern
------

- Function prototype: integer = CDLHARAMI(open, high, low, close)
- Signal: bullish (bearish)
- Pattern: reversal
- Definition: Bullish (bearish) harami: the first candle is a long-bodied white candle that completely engulfs the next small body. Their colors need not differ, though they usually do. This reversal is meaningful only in a clear downtrend (uptrend).
- Minimum number of candles: 2
- Output: 1 to 100, with larger values indicating greater certainty of a bullish pattern; -100 to -1, with smaller values indicating greater certainty of a bearish pattern
- Source file: `src/ta_func/ta_CDLHARAMI.c`

Key source excerpt:
```
/* Proceed with the calculation for the requested range.
    * Must have:
    * - first candle: long white (black) real body
    * - second candle: short real body totally engulfed by the first
    * The meaning of "short" and "long" is specified with TA_SetCandleSettings
    * outInteger is positive (1 to 100) when bullish or negative (-1 to -100) when bearish; 
    * the user should consider that a harami is significant when it appears in a downtrend if bullish or 
    * in an uptrend when bearish, while this function does not consider the trend
    */
```

Harami Cross Pattern
------

- Function prototype: integer = CDLHARAMICROSS(open, high, low, close)
- Signal: bullish (bearish)
- Pattern: reversal
- Definition: Bullish (bearish) harami cross: a bullish (bearish) harami whose second candle is a doji. This reversal is meaningful only in a clear downtrend (uptrend).
- Minimum number of candles: 2
- Output: 1 to 100, with larger values indicating greater certainty of a bullish pattern; -100 to -1, with smaller values indicating greater certainty of a bearish pattern
- Source file: `src/ta_func/ta_CDLHARAMICROSS.c`

Key source excerpt:
```
/* Proceed with the calculation for the requested range.
    * Must have:
    * - first candle: long white (black) real body
    * - second candle: doji totally engulfed by the first
    * The meaning of "doji" and "long" is specified with TA_SetCandleSettings
    * outInteger is positive (1 to 100) when bullish or negative (-1 to -100) when bearish; 
    * the user should consider that a harami cross is significant when it appears in a downtrend if bullish or 
    * in an uptrend when bearish, while this function does not consider the trend
    */
```

High-Wave Candle
------

- Function prototype: integer = CDLHIGHWAVE(open, high, low, close)
- Signal: indeterminate
- Pattern: other
- Definition: Like a doji, it has a small body, but with long upper and lower shadows. It is neither bullish nor bearish; it reflects market indecision.
- Minimum number of candles: 1
- Output: 1 to 100, with larger values indicating greater certainty of a bullish pattern; -100 to -1, with smaller values indicating greater certainty of a bearish pattern
- Source file: `src/ta_func/ta_CDLHIGHWAVE.c`

Key source excerpt:
```
/* Proceed with the calculation for the requested range.
    * Must have:
    * - short real body
    * - very long upper and lower shadow
    * The meaning of "short" and "very long" is specified with TA_SetCandleSettings
    * outInteger is positive (1 to 100) when white or negative (-1 to -100) when black;
    * it does not mean bullish or bearish
    */
```

Hikkake Pattern
------

- Function prototype: integer = CDLHIKKAKE(open, high, low, close)
- Signal: bullish (bearish)
- Pattern: reversal or continuation
- Definition: Bullish (bearish) hikkake: three candles have progressively lower (higher) highs and higher (lower) lows. Within the next three days confirmation appears when a close exceeds (falls below) the second candle's high (low). If a candle is both a confirmation and a hikkake pattern, the latter result is returned.
- Minimum number of candles: 4~6
- Output: 1 to 100, with larger values indicating greater certainty of a bullish pattern; -100 to -1, with smaller values indicating greater certainty of a bearish pattern
- Source file: `src/ta_func/ta_CDLHIKKAKE.c`

Key source excerpt:
```
/* Proceed with the calculation for the requested range.
    * Must have:
    * - first and second candle: inside bar (2nd has lower high and higher low than 1st)
    * - third candle: lower high and lower low than 2nd (higher high and higher low than 2nd)
    * outInteger[hikkakebar] is positive (1 to 100) or negative (-1 to -100) meaning bullish or bearish hikkake
    * Confirmation could come in the next 3 days with:
    * - a day that closes higher than the high (lower than the low) of the 2nd candle
    * outInteger[confirmationbar] is equal to 100 + the bullish hikkake result or -100 - the bearish hikkake result
    * Note: if confirmation and a new hikkake come at the same bar, only the new hikkake is reported (the new hikkake
    * overwrites the confirmation of the old hikkake)
    */
```

Modified Hikkake Pattern
------

- Function prototype: integer = CDLHIKKAKEMOD(open, high, low, close)
- Signal: bullish (bearish)
- Pattern: reversal
- Definition: Bullish (bearish) modified hikkake: four candles have progressively lower (higher) highs and higher (lower) lows. Within the next three days confirmation appears when a close exceeds (falls below) the third candle's high (low). If a candle is both a confirmation and a hikkake pattern, the latter result is returned. This reversal is meaningful only in a clear downtrend (uptrend).
- Minimum number of candles: 4~6
- Output: 1 to 100, with larger values indicating greater certainty of a bullish pattern; -100 to -1, with smaller values indicating greater certainty of a bearish pattern
- Source file: `src/ta_func/ta_CDLHIKKAKEMOD.c`

Key source excerpt:
```
/* Proceed with the calculation for the requested range.
    * Must have:
    * - first candle
    * - second candle: candle with range less than first candle and close near the bottom (near the top)
    * - third candle: lower high and higher low than 2nd
    * - fourth candle: lower high and lower low (higher high and higher low) than 3rd
    * outInteger[hikkake bar] is positive (1 to 100) or negative (-1 to -100) meaning bullish or bearish hikkake
    * Confirmation could come in the next 3 days with:
    * - a day that closes higher than the high (lower than the low) of the 3rd candle
    * outInteger[confirmationbar] is equal to 100 + the bullish hikkake result or -100 - the bearish hikkake result
    * Note: if confirmation and a new hikkake come at the same bar, only the new hikkake is reported (the new hikkake
    * overwrites the confirmation of the old hikkake);
    * the user should consider that modified hikkake is a reversal pattern, while hikkake could be both a reversal 
    * or a continuation pattern, so bullish (bearish) modified hikkake is significant when appearing in a downtrend 
    * (uptrend)
    */
```

Homing Pigeon
------

- Function prototype: integer = CDLHOMINGPIGEON(open, high, low, close)
- Signal: bullish
- Pattern: reversal
- Definition: The first day has a weak black body; the second has a small black body completely enclosed by the first body. This reversal is meaningful only in a clear downtrend.
- Minimum number of candles: 2
- Output: 1 to 100, with larger values indicating greater certainty of the pattern
- Source file: `src/ta_func/ta_CDLHOMINGPIGEON.c`

Key source excerpt:
```
/* Proceed with the calculation for the requested range.
    * Must have:
    * - first candle: long black candle
    * - second candle: short black real body completely inside the previous day's body
    * The meaning of "short" and "long" is specified with TA_SetCandleSettings
    * outInteger is positive (1 to 100): homing pigeon is always bullish; 
    * the user should consider that homing pigeon is significant when it appears in a downtrend,
    * while this function does not consider the trend
    */
```

Identical Three Crows
------

- Function prototype: integer = CDLIDENTICAL3CROWS(open, high, low, close)
- Signal: bearish
- Pattern: reversal
- Definition: The pattern meets the definition of three black crows, but the last two candles must open at or very near the prior close. This reversal is meaningful only at high price levels or after a well-developed advance.
- Minimum number of candles: 3
- Output: -100 to -1, with smaller values indicating greater certainty of the pattern
- Source file: `src/ta_func/ta_CDLIDENTICAL3CROWS.c`

Key source excerpt:
```
/* Proceed with the calculation for the requested range.
    * Must have:
    * - three consecutive and declining black candlesticks
    * - each candle must have no or very short lower shadow
    * - each candle after the first must open at or very close to the prior candle's close
    * The meaning of "very short" is specified with TA_SetCandleSettings;
    * the meaning of "very close" is specified with TA_SetCandleSettings (Equal);
    * outInteger is negative (-1 to -100): identical three crows is always bearish; 
    * the user should consider that identical 3 crows is significant when it appears after a mature advance or at high levels, 
    * while this function does not consider it
    */
```

In-Neck Pattern
------

- Function prototype: integer = CDLINNECK(open, high, low, close)
- Signal: bearish
- Pattern: continuation
- Definition: The first day has a weak black body. The second opens below the first low, rises, but closes in the lower part of the first body near its close. This continuation is meaningful only in a downtrend.
- Minimum number of candles: 2
- Output: -100 to -1, with smaller values indicating greater certainty of the pattern
- Source file: `src/ta_func/ta_CDLINNECK.c`

Key source excerpt:
```
/* Proceed with the calculation for the requested range.
    * Must have:
    * - first candle: long black candle
    * - second candle: white candle with open below previous day low and close slightly into previous day body
    * The meaning of "equal" is specified with TA_SetCandleSettings
    * outInteger is negative (-1 to -100): in-neck is always bearish
    * the user should consider that in-neck is significant when it appears in a downtrend, while this function 
    * does not consider it
    */
```

Inverted Hammer
------

- Function prototype: integer = CDLINVERTEDHAMMER(open, high, low, close)
- Signal: bullish
- Pattern: reversal
- Definition: The body is at the bottom of the price range, with a very short or nonexistent lower shadow and a long upper shadow, and gaps down from the preceding body. This reversal appears only in a clear downtrend.
- Minimum number of candles: 1
- Output: 1 to 100, with larger values indicating greater certainty of the pattern
- Source file: `src/ta_func/ta_CDLINVERTEDHAMMER.c`

Key source excerpt:
```
/* Proceed with the calculation for the requested range.
    * Must have:
    * - small real body
    * - long upper shadow
    * - no, or very short, lower shadow
    * - gap down
    * The meaning of "short", "very short" and "long" is specified with TA_SetCandleSettings;
    * outInteger is positive (1 to 100): inverted hammer is always bullish;
    * the user should consider that an inverted hammer must appear in a downtrend, while this function does not consider it
    */
```

Kicking
------

- Function prototype: integer = CDLKICKING(open, high, low, close)
- Signal: bullish (bearish)
- Pattern: reversal
- Definition: Bullish (bearish) kicking: the first candle is a black (white) marubozu; the second opens with an upward (downward) gap and closes as a white (black) marubozu.
- Minimum number of candles: 2
- Output: 1 to 100, with larger values indicating greater certainty of a bullish pattern; -100 to -1, with smaller values indicating greater certainty of a bearish pattern
- Source file: `src/ta_func/ta_CDLKICKING.c`

Key source excerpt:
```
/* Proceed with the calculation for the requested range.
    * Must have:
    * - first candle: marubozu
    * - second candle: opposite color marubozu
    * - gap between the two candles: upside gap if black then white, downside gap if white then black
    * The meaning of "long body" and "very short shadow" is specified with TA_SetCandleSettings
    * outInteger is positive (1 to 100) when bullish or negative (-1 to -100) when bearish
    */
```

Kicking - Bull / Bear determined by the longer Marubozu
------

- Function prototype: integer = CDLKICKINGBYLENGTH(open, high, low, close)
- Signal: bullish (bearish)
- Pattern: reversal
- Definition: The kicking definition applies, but the bullish or bearish direction is determined by the longer of the two marubozu candles.
- Minimum number of candles: 2
- Output: 1 to 100, with larger values indicating greater certainty of a bullish pattern; -100 to -1, with smaller values indicating greater certainty of a bearish pattern
- Source file: `src/ta_func/ta_CDLKICKINGBYLENGTH.c`

Key source excerpt:
```
/* Proceed with the calculation for the requested range.
    * Must have:
    * - first candle: marubozu
    * - second candle: opposite color marubozu
    * - gap between the two candles: upside gap if black then white, downside gap if white then black
    * The meaning of "long body" and "very short shadow" is specified with TA_SetCandleSettings
    * outInteger is positive (1 to 100) when bullish or negative (-1 to -100) when bearish; the longer of the two
    * marubozu determines the bullishness or bearishness of this pattern
    */
```

Ladder Bottom
------

- Function prototype: integer = CDLLADDERBOTTOM(open, high, low, close)
- Signal: bullish
- Pattern: reversal
- Definition: The first three candles meet the definition of three black crows. The fourth is a black candle with a long upper shadow. The fifth opens above the fourth body, forms a white body, and closes above the fourth high. This reversal is meaningful only in a clear downtrend.
- Minimum number of candles: 5
- Output: 1 to 100, with larger values indicating greater certainty of the pattern
- Source file: `src/ta_func/ta_CDLLADDERBOTTOM.c`

Key source excerpt:
```
/* Proceed with the calculation for the requested range.
    * Must have:
    * - three black candlesticks with consecutively lower opens and closes
    * - fourth candle: black candle with an upper shadow (it's supposed to be not very short)
    * - fifth candle: white candle that opens above prior candle's body and closes above prior candle's high
    * The meaning of "very short" is specified with TA_SetCandleSettings
    * outInteger is positive (1 to 100): ladder bottom is always bullish; 
    * the user should consider that ladder bottom is significant when it appears in a downtrend, 
    * while this function does not consider it
    */
```

Long Legged Doji
------

- Function prototype: integer = CDLLONGLEGGEDDOJI(open, high, low, close)
- Signal: indeterminate
- Pattern: other
- Definition: A star with one or two long shadows. A long-legged doji is not inherently bullish; it shows market uncertainty.
- Minimum number of candles: 1
- Output: 1 to 100, with larger values indicating greater certainty of the pattern
- Source file: `src/ta_func/ta_CDLLONGLEGGEDDOJI.c`

Key source excerpt:
```
/* Proceed with the calculation for the requested range.
    *
    * Must have:
    * - doji body
    * - one or two long shadows
    * The meaning of "doji" is specified with TA_SetCandleSettings
    * outInteger is always positive (1 to 100) but this does not mean it is bullish: long legged doji shows uncertainty
    */
```

Long Line Candle
------

- Function prototype: integer = CDLLONGLINE(open, high, low, close)
- Signal: indeterminate
- Pattern: other
- Definition: A candle with a long real body and upper and lower shadows. It does not imply either a bullish or bearish signal.
- Minimum number of candles: 1
- Output: 1 to 100, with larger values indicating greater certainty of a bullish pattern; -100 to -1, with smaller values indicating greater certainty of a bearish pattern
- Source file: `src/ta_func/ta_CDLLONGLINE.c`

Key source excerpt:
```
/* Proceed with the calculation for the requested range.
    * Must have:
    * - long real body
    * - short upper and lower shadow
    * The meaning of "long" and "short" is specified with TA_SetCandleSettings
    * outInteger is positive (1 to 100) when white (bullish), negative (-1 to -100) when black (bearish)
    */
```

Marubozu
------

- Function prototype: integer = CDLMARUBOZU(open, high, low, close)
- Signal: bullish (bearish)
- Pattern: continuation
- Definition: White (black) marubozu: a strong white (weak black) candle opens at the day's low (high), or has only a very short lower (upper) shadow, then rises (falls) throughout the day and closes at the high (low), or has only a very short upper (lower) shadow.
- Minimum number of candles: 1
- Output: 1 to 100, with larger values indicating greater certainty of a bullish pattern; -100 to -1, with smaller values indicating greater certainty of a bearish pattern
- Source file: `src/ta_func/ta_CDLMARUBOZU.c`

Key source excerpt:
```
/* Proceed with the calculation for the requested range.
    * Must have:
    * - long real body
    * - no or very short upper and lower shadow
    * The meaning of "long" and "very short" is specified with TA_SetCandleSettings
    * outInteger is positive (1 to 100) when white (bullish), negative (-1 to -100) when black (bearish)
    */
```

Matching Low
------

- Function prototype: integer = CDLMATCHINGLOW(open, high, low, close)
- Signal: bullish
- Pattern: reversal
- Definition: The first and second days are black candles, and the second closes near the first close.
- Minimum number of candles: 2
- Output: 1 to 100, with larger values indicating greater certainty of the pattern
- Source file: `src/ta_func/ta_CDLMATCHINGLOW.c`

Key source excerpt:
```
/* Proceed with the calculation for the requested range.
    * Must have:
    * - first candle: black candle
    * - second candle: black candle with the close equal to the previous close
    * The meaning of "equal" is specified with TA_SetCandleSettings
    * outInteger is always positive (1 to 100): matching low is always bullish;
    */
```

Mat Hold
------

- Function prototype: integer = CDLMATHOLD(open, high, low, close, penetration=0)
- Signal: bullish
- Pattern: continuation
- Definition: A strong white candle is followed by three or more progressively declining small-bodied candles. The first of these is black and gaps from the first day's body. The other two small bodies close inside the first day's body. The final day is another strong white candle, opening above the prior close and closing at the pattern's high.
- Minimum number of candles: 5
- Output: 1 to 100, with larger values indicating greater certainty of the pattern
- Source file: `src/ta_func/ta_CDLMATHOLD.c`

Key source excerpt:
```
/* Proceed with the calculation for the requested range.
    * Must have:
    * - first candle: long white candle
    * - upside gap between the first and the second bodies
    * - second candle: small black candle
    * - third and fourth candles: falling small real body candlesticks (commonly black) that hold within the long 
    *   white candle's body and are higher than the reaction days of the rising three methods
    * - fifth candle: white candle that opens above the previous small candle's close and closes higher than the 
    *   high of the highest reaction day
    * The meaning of "short" and "long" is specified with TA_SetCandleSettings; 
    * "hold within" means "a part of the real body must be within";
    * optInPenetration is the maximum percentage of the first white body the reaction days can penetrate (it is 
    * to specify how much the reaction days should be "higher than the reaction days of the rising three methods")
    * outInteger is positive (1 to 100): mat hold is always bullish
    */
```

Morning Doji Star
------

- Function prototype: integer = CDLMORNINGDOJISTAR(open, high, low, close, penetration=0)
- Signal: bullish
- Pattern: reversal
- Definition: A morning star whose second candle is a doji. This reversal is meaningful only in a clear downtrend.
- Minimum number of candles: 3
- Output: 1 to 100, with larger values indicating greater certainty of the pattern
- Source file: `src/ta_func/ta_CDLMORNINGDOJISTAR.c`

Key source excerpt:
```
/* Proceed with the calculation for the requested range.
    * Must have:
    * - first candle: long black real body
    * - second candle: doji gapping down
    * - third candle: white real body that moves well within the first candle's real body
    * The meaning of "doji" and "long" is specified with TA_SetCandleSettings
    * The meaning of "moves well within" is specified with optInPenetration and "moves" should mean the real body should
    * not be short ("short" is specified with TA_SetCandleSettings) - Greg Morris wants it to be long, someone else want
    * it to be relatively long
    * outInteger is positive (1 to 100): morning doji star is always bullish;
    * the user should consider that a morning star is significant when it appears in a downtrend, 
    * while this function does not consider the trend
    */
```

Morning Star
------

- Function prototype: integer = CDLMORNINGSTAR(open, high, low, close, penetration=0)
- Signal: bullish
- Pattern: reversal
- Definition: The first day is a strong black body; the second opens with a downward gap, does not fill it, and closes as a doji. The third is a strong white candle that closes within the first body. This reversal is meaningful only in a clear downtrend.
- Minimum number of candles: 3
- Output: 1 to 100, with larger values indicating greater certainty of the pattern
- Source file: `src/ta_func/ta_CDLMORNINGSTAR.c`

Key source excerpt:
```
/* Proceed with the calculation for the requested range.
    * Must have:
    * - first candle: long black real body
    * - second candle: star (Short real body gapping down)
    * - third candle: white real body that moves well within the first candle's real body
    * The meaning of "short" and "long" is specified with TA_SetCandleSettings
    * The meaning of "moves well within" is specified with optInPenetration and "moves" should mean the real body should
    * not be short ("short" is specified with TA_SetCandleSettings) - Greg Morris wants it to be long, someone else want
    * it to be relatively long
    * outInteger is positive (1 to 100): morning star is always bullish; 
    * the user should consider that a morning star is significant when it appears in a downtrend, 
    * while this function does not consider the trend
    */
```

On-Neck Pattern
------

- Function prototype: integer = CDLONNECK(open, high, low, close)
- Signal: bearish
- Pattern: continuation
- Definition: The first day has a weak black body. The second opens below the first low, rises, but closes near the first low. This continuation is meaningful only in a downtrend.
- Minimum number of candles: 2
- Output: -100 to -1, with smaller values indicating greater certainty of the pattern
- Source file: `src/ta_func/ta_CDLONNECK.c`

Key source excerpt:
```
/* Proceed with the calculation for the requested range.
    * Must have:
    * - first candle: long black candle
    * - second candle: white candle with open below previous day low and close equal to previous day low
    * The meaning of "equal" is specified with TA_SetCandleSettings
    * outInteger is negative (-1 to -100): on-neck is always bearish
    * the user should consider that on-neck is significant when it appears in a downtrend, while this function 
    * does not consider it
    */
```

Piercing Pattern
------

- Function prototype: integer = CDLPIERCING(open, high, low, close)
- Signal: bullish
- Pattern: reversal
- Definition: The first day has a weak black body. The second opens inside the first body but closes above its midpoint. This reversal is meaningful only in a downtrend.
- Minimum number of candles: 2
- Output: 1 to 100, with larger values indicating greater certainty of the pattern
- Source file: `src/ta_func/ta_CDLPIERCING.c`

Key source excerpt:
```
/* Proceed with the calculation for the requested range.
    * Must have:
    * - first candle: long black candle
    * - second candle: long white candle with open below previous day low and close at least at 50% of previous day 
    * real body
    * The meaning of "long" is specified with TA_SetCandleSettings
    * outInteger is positive (1 to 100): piercing pattern is always bullish
    * the user should consider that a piercing pattern is significant when it appears in a downtrend, while 
    * this function does not consider it
    */
```

Rickshaw Man
------

- Function prototype: integer = CDLRICKSHAWMAN(open, high, low, close)
- Signal: indeterminate
- Pattern: reversal
- Definition: A doji whose body lies near the midpoint of its upper and lower shadows. It implies neither a bullish nor a bearish signal.
- Minimum number of candles: 1
- Output: 1 to 100, with larger values indicating greater certainty of the pattern
- Source file: `src/ta_func/ta_CDLRICKSHAWMAN.c`

Key source excerpt:
```
/* Proceed with the calculation for the requested range.
    *
    * Must have:
    * - doji body
    * - two long shadows
    * - body near the midpoint of the high-low range
    * The meaning of "doji" and "near" is specified with TA_SetCandleSettings
    * outInteger is always positive (1 to 100) but this does not mean it is bullish: rickshaw man shows uncertainty
    */
```

Rising / Falling Three Methods
------

- Function prototype: integer = CDLRISEFALL3METHODS(open, high, low, close)
- Signal: bullish (bearish)
- Pattern: continuation
- Definition: Rising (falling) three methods: a strong white (black) candle is followed by three or more progressively declining (rising) small-bodied candles, whose bodies remain within the first candle's range. The last day is another strong white (weak black) candle, opening above (below) the preceding close and closing above (below) the first close.
- Minimum number of candles: 5
- Output: 1 to 100, with larger values indicating greater certainty of a bullish pattern; -100 to -1, with smaller values indicating greater certainty of a bearish pattern
- Source file: `src/ta_func/ta_CDLRISEFALL3METHODS.c`

Key source excerpt:
```
/* Proceed with the calculation for the requested range.
    * Must have:
    * - first candle: long white (black) candlestick
    * - then: group of falling (rising) small real body candlesticks (commonly black (white)) that hold within 
    *   the prior long candle's range: ideally they should be three but two or more than three are ok too
    * - final candle: long white (black) candle that opens above (below) the previous small candle's close 
    *   and closes above (below) the first long candle's close
    * The meaning of "short" and "long" is specified with TA_SetCandleSettings; here only patterns with 3 small candles
    * are considered;
    * outInteger is positive (1 to 100) or negative (-1 to -100)
    */
```

Separating Lines
------

- Function prototype: integer = CDLSEPARATINGLINES(open, high, low, close)
- Signal: bullish (bearish)
- Pattern: continuation
- Definition: Bullish (bearish) separating lines: the first candle is black (white), and the second is a bullish (bearish) belt-hold opening at the same level as the first. This continuation is significant only when the second belt-hold is in the direction of the coming trend.
- Minimum number of candles: 2
- Output: 1 to 100, with larger values indicating greater certainty of a bullish pattern; -100 to -1, with smaller values indicating greater certainty of a bearish pattern
- Source file: `src/ta_func/ta_CDLSEPARATINGLINES.c`

Key source excerpt:
```
/* Proceed with the calculation for the requested range.
    * Must have:
    * - first candle: black (white) candle
    * - second candle: bullish (bearish) belt hold with the same open as the prior candle
    * The meaning of "long body" and "very short shadow" of the belt hold is specified with TA_SetCandleSettings
    * outInteger is positive (1 to 100) when bullish or negative (-1 to -100) when bearish;
    * the user should consider that separating lines is significant when coming in a trend and the belt hold has 
    * the same direction of the trend, while this function does not consider it
    */
```

Shooting Star
------

- Function prototype: integer = CDLSHOOTINGSTAR(open, high, low, close)
- Signal: bearish
- Pattern: reversal
- Definition: A small body lies at the bottom of the price range, with a long upper shadow and a very short or nonexistent lower shadow, and gaps from the prior body. This reversal appears only in a clear uptrend.
- Minimum number of candles: 1
- Output: -100 to -1, with smaller values indicating greater certainty of the pattern
- Source file: `src/ta_func/ta_CDLSHOOTINGSTAR.c`

Key source excerpt:
```
/* Proceed with the calculation for the requested range.
    * Must have:
    * - small real body
    * - long upper shadow
    * - no, or very short, lower shadow
    * - gap up from prior real body
    * The meaning of "short", "very short" and "long" is specified with TA_SetCandleSettings;
    * outInteger is negative (-1 to -100): shooting star is always bearish;
    * the user should consider that a shooting star must appear in an uptrend, while this function does not consider it
    */
```

Short Line Candle
------

- Function prototype: integer = CDLSHORTLINE(open, high, low, close)
- Signal: indeterminate
- Pattern: other
- Definition: A candle with a short real body and upper and lower shadows. It implies neither a bullish nor a bearish signal.
- Minimum number of candles: 1
- Output: 1 to 100, with larger values indicating greater certainty of a bullish pattern; -100 to -1, with smaller values indicating greater certainty of a bearish pattern
- Source file: `src/ta_func/ta_CDLSHORTLINE.c`

Key source excerpt:
```
/* Proceed with the calculation for the requested range.
    * Must have:
    * - short real body
    * - short upper and lower shadow
    * The meaning of "short" is specified with TA_SetCandleSettings
    * outInteger is positive (1 to 100) when white, negative (-1 to -100) when black;
    * it does not mean bullish or bearish
    */
```

Spinning Top
------

- Function prototype: integer = CDLSPINNINGTOP(open, high, low, close)
- Signal: indeterminate
- Pattern: other
- Definition: A candle with a short real body and upper and lower shadows longer than the body. It implies neither a bullish nor a bearish signal.
- Minimum number of candles: 1
- Output: 1 to 100, with larger values indicating greater certainty of a bullish pattern; -100 to -1, with smaller values indicating greater certainty of a bearish pattern
- Source file: `src/ta_func/ta_CDLSPINNINGTOP.c`

Key source excerpt:
```
/* Proceed with the calculation for the requested range.
    * Must have:
    * - small real body
    * - shadows longer than the real body
    * The meaning of "short" is specified with TA_SetCandleSettings
    * outInteger is positive (1 to 100) when white or negative (-1 to -100) when black;
    * it does not mean bullish or bearish
    */
```

Stalled Pattern
------

- Function prototype: integer = CDLSTALLEDPATTERN(open, high, low, close)
- Signal: bearish
- Pattern: reversal
- Definition: The pattern meets the definition of three white soldiers. Of the last two candles, the earlier is a white body with a short or nonexistent upper shadow and opens within or near the first body. The later gaps slightly near the top of the preceding body and closes as a small-bodied candle. This reversal is meaningful only in a clear uptrend.
- Minimum number of candles: 3
- Output: -100 to -1, with smaller values indicating greater certainty of the pattern
- Source file: `src/ta_func/ta_CDLSTALLEDPATTERN.c`

Key source excerpt:
```
/* Proceed with the calculation for the requested range.
    * Must have:
    * - three white candlesticks with consecutively higher closes
    * - first candle: long white
    * - second candle: long white with no or very short upper shadow opening within or near the previous white real body
    * and closing higher than the prior candle
    * - third candle: small white that gaps away or "rides on the shoulder" of the prior long real body (= it's at 
    * the upper end of the prior real body)
    * The meanings of "long", "very short", "short", "near" are specified with TA_SetCandleSettings;
    * outInteger is negative (-1 to -100): stalled pattern is always bearish;
    * the user should consider that stalled pattern is significant when it appears in uptrend, while this function 
    * does not consider it
    */
```

Stick Sandwich
------

- Function prototype: integer = CDLSTICKSANDWICH(open, high, low, close)
- Signal: bullish
- Pattern: reversal
- Definition: The first candle is black; the second is white with a low above the first close; the third is black and closes at the same level as the first. This reversal is meaningful only in a clear downtrend.
- Minimum number of candles: 3
- Output: 1 to 100, with larger values indicating greater certainty of the pattern
- Source file: `src/ta_func/ta_CDLSTICKSANDWICH.c`

Key source excerpt:
```
/* Proceed with the calculation for the requested range.
    * Must have:
    * - first candle: black candle
    * - second candle: white candle that trades only above the prior close (low > prior close)
    * - third candle: black candle with the close equal to the first candle's close
    * The meaning of "equal" is specified with TA_SetCandleSettings
    * outInteger is always positive (1 to 100): stick sandwich is always bullish;
    * the user should consider that stick sandwich is significant when coming in a downtrend, 
    * while this function does not consider it
    */
```

Takuri (Dragonfly Doji with very long lower shadow)
------

- Function prototype: integer = CDLTAKURI(open, high, low, close)
- Signal: indeterminate
- Pattern: reversal
- Definition: A doji with a very short or nonexistent upper shadow and a very long lower shadow, usually longer than that of a dragonfly doji. This reversal is not inherently bullish; assess it in the context of the prior trend.
- Minimum number of candles: 1
- Output: 1 to 100, with larger values indicating greater certainty of the pattern
- Source file: `src/ta_func/ta_CDLTAKURI.c`

Key source excerpt:
```
/* Proceed with the calculation for the requested range.
    *
    * Must have:
    * - doji body
    * - open and close at the high of the day = no or very short upper shadow
    * - very long lower shadow
    * The meaning of "doji", "very short" and "very long" is specified with TA_SetCandleSettings
    * outInteger is always positive (1 to 100) but this does not mean it is bullish: takuri must be considered
    * relatively to the trend
    */
```

Tasuki Gap
------

- Function prototype: integer = CDLTASUKIGAP(open, high, low, close)
- Signal: bullish (bearish)
- Pattern: continuation
- Definition: Upside (downside) tasuki gap: the second candle is white (black) and gaps up (down); the third is black (white), similar in length, opens within the second body, and does not fill the gap. This continuation is meaningful only in a clear trend.
- Minimum number of candles: 3
- Output: 1 to 100, with larger values indicating greater certainty of a bullish pattern; -100 to -1, with smaller values indicating greater certainty of a bearish pattern
- Source file: `src/ta_func/ta_CDLTASUKIGAP.c`

Key source excerpt:
```
/* Proceed with the calculation for the requested range.
    * Must have:
    * - upside (downside) gap
    * - first candle after the window: white (black) candlestick
    * - second candle: black (white) candlestick that opens within the previous real body and closes under (above)
    *   the previous real body inside the gap
    * - the size of two real bodies should be near the same
    * The meaning of "near" is specified with TA_SetCandleSettings
    * outInteger is positive (1 to 100) when bullish or negative (-1 to -100) when bearish;
    * the user should consider that tasuki gap is significant when it appears in a trend, while this function does 
    * not consider it
    */
```

Thrusting Pattern
------

- Function prototype: integer = CDLTHRUSTING(open, high, low, close)
- Signal: bearish
- Pattern: continuation
- Definition: The first day has a weak black body. The second opens below the first low, rises, but closes below the first body's midpoint. To distinguish it from an in-neck pattern, its close should not be very near the first close. This continuation is meaningful only in a downtrend; in an impending uptrend or when repeated within a few days, it may instead be bullish.
- Minimum number of candles: 2
- Output: -100 to -1, with smaller values indicating greater certainty of the pattern
- Source file: `src/ta_func/ta_CDLTHRUSTING.c`

Key source excerpt:
```
/* Proceed with the calculation for the requested range.
    * Must have:
    * - first candle: long black candle
    * - second candle: white candle with open below previous day low and close into previous day body under the midpoint;
    * to differentiate it from in-neck the close should not be equal to the black candle's close
    * The meaning of "equal" is specified with TA_SetCandleSettings
    * outInteger is negative (-1 to -100): thrusting pattern is always bearish
    * the user should consider that the thrusting pattern is significant when it appears in a downtrend and it could be 
    * even bullish "when coming in an uptrend or occurring twice within several days" (Steve Nison says), while this 
    * function does not consider the trend
    */
```

Tristar Pattern
------

- Function prototype: integer = CDLTRISTAR(open, high, low, close)
- Signal: indeterminate
- Pattern: other
- Definition: Three doji, the middle one being a doji star.
- Minimum number of candles: 3
- Output: 1 to 100, with larger values indicating greater certainty of the pattern
- Source file: `src/ta_func/ta_CDLTRISTAR.c`

Key source excerpt:
```
/* Proceed with the calculation for the requested range.
    * Must have:
    * - 3 consecutive doji days
    * - the second doji is a star
    * The meaning of "doji" is specified with TA_SetCandleSettings
    * outInteger is positive (1 to 100) when bullish or negative (-1 to -100) when bearish
    */
```

Unique 3 River
------

- Function prototype: integer = CDLUNIQUE3RIVER(open, high, low, close)
- Signal: bullish
- Pattern: reversal
- Definition: The first day has a weak black body. The second is black, reaches a lower low than the first, and forms a harami with it. The third has a small white body and opens no lower than the second low. Ideally both the third open and close are below the second close. This reversal is meaningful only in a clear downtrend.
- Minimum number of candles: 3
- Output: 1 to 100, with larger values indicating greater certainty of the pattern
- Source file: `src/ta_func/ta_CDLUNIQUE3RIVER.c`

Key source excerpt:
```
/* Proceed with the calculation for the requested range.
    * Must have:
    * - first candle: long black candle
    * - second candle: black harami candle with a lower low than the first candle's low
    * - third candle: small white candle with open not lower than the second candle's low, better if its open and 
    *   close are under the second candle's close
    * The meaning of "short" and "long" is specified with TA_SetCandleSettings
    * outInteger is positive (1 to 100): unique 3 river is always bullish and should appear in a downtrend 
    * to be significant, while this function does not consider the trend
    */
```

Upside Gap Two Crows
------

- Function prototype: integer = CDLUPSIDEGAP2CROWS(open, high, low, close)
- Signal: bearish
- Pattern: reversal
- Definition: The first day has a strong white body; the second is a black body gapping above it. The third black candle opens above the second open and closes above the first open, completely engulfing the second black candle. This reversal is meaningful only in a clear uptrend.
- Minimum number of candles: 3
- Output: -100 to -1, with smaller values indicating greater certainty of the pattern
- Source file: `src/ta_func/ta_CDLUPSIDEGAP2CROWS.c`

Key source excerpt:
```
/* Proceed with the calculation for the requested range.
    * Must have:
    * - first candle: white candle, usually long
    * - second candle: small black real body
    * - gap between the first and the second candle's real bodies
    * - third candle: black candle with a real body that engulfs the preceding candle 
    *   and closes above the white candle's close
    * The meaning of "short" and "long" is specified with TA_SetCandleSettings
    * outInteger is negative (-1 to -100): upside gap two crows is always bearish; 
    * the user should consider that an upside gap two crows is significant when it appears in an uptrend, 
    * while this function does not consider the trend
    */
```

Upside / Downside Gap Three Methods
------

- Function prototype: integer = CDLXSIDEGAP3METHODS(open, high, low, close)
- Signal: bullish (bearish)
- Pattern: continuation
- Definition: Upside (downside) gap three methods: the first and second candles are white (black), with the second body gapping up (down) from the first. The third is black (white), opens within the second body, and closes within the first body, filling the gap. This reversal is meaningful only in a clear trend.
- Minimum number of candles: 3
- Output: 1 to 100, with larger values indicating greater certainty of a bullish pattern; -100 to -1, with smaller values indicating greater certainty of a bearish pattern
- Source file: `src/ta_func/ta_CDLXSIDEGAP3METHODS.c`

Key source excerpt:
```
/* Proceed with the calculation for the requested range.
    * Must have:
    * - first candle: white (black) candle
    * - second candle: white (black) candle
    * - upside (downside) gap between the first and the second real bodies
    * - third candle: black (white) candle that opens within the second real body and closes within the first real body
    * outInteger is positive (1 to 100) when bullish or negative (-1 to -100) when bearish;
    * the user should consider that up/downside gap 3 methods is significant when it appears in a trend, while this 
    * function does not consider it
    */
```

### References

- [Japanese Candlestick Charting Techniques: A Contemporary Guide to the Ancient Investment Techniques of the Far East](https://item.jd.com/10090445.html)
- [Glossary A: A Short Dictionary of Candlestick Terms and Illustrations](http://www.818qihuo.com/book/ribenlazhutu/4149.html)
- [TA-Lib Study Notes: Candlestick Pattern Recognition](https://xueqiu.com/2729190594/80199191)
- [QuantShare Programming Language - PDF](https://www.quantshare.com/download/QuantShareLanguage.pdf)
