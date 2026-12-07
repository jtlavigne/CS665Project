import { colors } from "../theme/theme";

export function getStatColor(statID: number): string {
    switch (statID) {
        case 1:
        case 16:
            return colors.health;

        case 2:
        case 17:
            return colors.mana;

        case 3:
        case 11:
        case 12:
            return colors.attackDamage;

        case 4:
        case 13:
        case 26:
            return colors.abilityPower;

        case 5:
            return colors.armor;

        case 6:
            return colors.magicResistance;

        case 7:
            return colors.attackSpeed;

        case 8:
        case 19:
            return colors.criticalStrike;

        case 10:
            return colors.movementSpeed;

        case 24:
            return colors.gold;

        default:
            return colors.text;
    }
}