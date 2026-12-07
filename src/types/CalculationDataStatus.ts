export interface CalculationDataStatus {
    isReady: boolean;
    dataDragonVersion: string | null;
    communityDragonVersion: string | null;
    championSupplementVersion: string | null;
    championSupplementParserVersion: string | null;
    completeSupplements: boolean;
    errors: string[];
}