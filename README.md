# OCHRE & DEW

[![make.fun competition](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/c/best-gardening-game-20261201-2200)
[![Rank](https://make.fun/badge/best-gardening-game-20261201-2200/HasanAsgap/ochre-and-dew-20261201/rank.svg)](https://make.fun/c/best-gardening-game-20261201-2200)
[![Reward](https://make.fun/badge/best-gardening-game-20261201-2200/HasanAsgap/ochre-and-dew-20261201/reward.svg)](https://make.fun/c/best-gardening-game-20261201-2200)

An original coastal terrace tactical gardening game built for the [make.fun Best Gardening Game bounty](https://make.fun/c/best-gardening-game-20261201-2200).

## Premise

Tend four raised cedar beds carved into a sunlit limestone terrace above a dry coast. Carry your heirloom copper watering can, read tomorrow's weather and next season's market multipliers in the Seasonal Almanac, and manage persistent soil moisture, humus fertility, straw mulch, companion pest shielding, and regrowing heirloom crops across a 16-day year:

- **Dewtide (Days 1–4)**: Coastal mist and rain, abundant rainwater cistern, overwatering rot risk for Saffron Bulbs.
- **High Sun (Days 5–8)**: Golden heat, shrinking cistern water, rapid evaporation, prime payoff for Sunspire Melon and Saffron Bulb.
- **Amber Gust (Days 9–12)**: Dry winds and leaf beetles; straw mulch and Frostmint companion planting protect Copper Fig and Lantern Pepper.
- **Frostveil (Days 13–16)**: Coastal frost slows unmulched crops while Frostmint restores soil humus and pays double.

## Controls

- **Mouse**: Hover any plot for soil & crop telemetry; left-click performs smart contextual action (shoo beetle, harvest ripe crop, plant seed, mulch, water, or refill at Rain Cistern); right-click any seed card to quick-buy a seed packet.
- **Keyboard**: `WASD` / Arrow keys move the plot cursor; `Space` / `Enter` acts; `1`–`6` select seed packets; `W` Watering Can, `M` Straw Mulch, `H` Harvest Basket, `R` Refill at Cistern, `S` Sell Harvest Crate, `N` / `Tab` End Day.

## Running Locally

Serve `game/` with any static HTTP server (zero build step, zero external dependencies, zero network requests), or build the submission dossier with Node 22+:

```bash
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```
