
# LeagueBuildPlanner

LeagueBuildPlanner is a cross-platform League of Legends build
planning and stat calculation application developed using React
Native, Expo, TypeScript, and SQLite.

The application allows users to browse champions and items,
create custom builds, calculate character statistics, and save
build configurations locally.

## Features

- Champion browser with search functionality
- Champion statistics and level scaling from levels 1–18
- Item browser with search, sorting, and stat filtering
- Six-slot equipment system
- Automatic build stat calculations
- Detailed base and bonus stat breakdowns
- Attack speed and movement speed calculations
- Armor and magic resistance calculations
- Effective health calculations
- Total build cost calculation
- Save, edit, duplicate, and delete builds
- Unsaved change protection
- Local SQLite database
- Automatic game data synchronization on startup
- Offline access to previously downloaded game data
- Settings drawer with database and application information

## Technologies Used

| Technology | Purpose |
|------------|---------|
| React Native | Cross-platform user interface |
| Expo | Application development framework |
| Expo Router | Application navigation |
| TypeScript | Application logic and type safety |
| SQLite | Local relational database |
| Data Dragon | Champion and item data |
| CommunityDragon | Supplemental champion statistics |

## Installation

### Prerequisites

Install the following software:

- Node.js 22 LTS
- npm
- Git
- A modern web browser

Node.js:
https://nodejs.org/

Git:
https://git-scm.com/

Expo Go is optional and is only required when running the
application on a physical mobile device.

### Clone the Repository

Open a terminal or PowerShell window and run:

```bash
git clone https://github.com/YOUR_USERNAME/LeagueBuildPlanner.git
cd LeagueBuildPlanner
```

Replace YOUR_USERNAME with the repository owner's GitHub username.

### Install Dependencies

```bash
npm ci
```

If a package-lock.json file is not available, use:

```bash
npm install
```

## Running the Application

### Option 1: Web Browser (Recommended)

Run:

```bash
npm run web
```

Expo will start the development server and open the application
in your default web browser.

If the browser does not open automatically, use the URL
displayed in the terminal.

A current version of Chrome or Edge is recommended.

### Option 2: Physical Mobile Device

Install Expo Go on an iOS or Android device.

Start the development server:

```bash
npm start
```

Scan the QR code displayed in the terminal using Expo Go
or the device's camera, as appropriate.

The mobile device and computer should be connected to the
same network.

If the local network connection does not work, try:

```bash
npx expo start --tunnel
```

Expo Go must support the Expo SDK version used by this project.

### Option 3: Android Emulator

This option requires Android Studio and a configured
Android emulator.

Start the emulator and run:

```bash
npm run android
```

## First Launch

During the first launch, the application:

1. Initializes the local SQLite database.
2. Retrieves the current League of Legends patch version.
3. Downloads champion and item data from Data Dragon.
4. Downloads supplemental champion statistics from CommunityDragon.
5. Populates the local relational database.
6. Opens the main application interface.

The first launch requires an internet connection and may take
longer than subsequent launches.

Once the game data has been downloaded successfully, the
application can use its locally stored data when an internet
connection is unavailable.

Champion and item artwork may still require an internet connection.

## Using the Application

### Build Editor

The Build tab allows users to:

1. Select a champion.
2. Set the champion's level.
3. Equip up to six items.
4. View calculated champion statistics.
5. Review detailed stat breakdowns.
6. Save the completed build.

### Champions

The Champions tab allows users to browse and search available
champions, view champion information, and inspect base and
level-scaled statistics.

### Items

The Items tab allows users to browse available Summoner's Rift
items, search by name, filter by statistics, sort by cost,
and view item descriptions.

### Saved Builds

The Saved tab allows users to open, modify, duplicate,
and delete previously saved builds.

Builds are stored locally on the device or browser.

### Settings

The settings drawer can be opened using the hamburger menu
in the upper-right corner of the application.

It displays:

- Installed game data versions
- Champion and item counts
- Saved build count
- Calculation data readiness
- Local database information
- Application information

The application automatically checks for game data updates
during startup.

## Database Design

LeagueBuildPlanner uses a relational SQLite database named
leagueplanner.db.

The database contains the following tables:

| Table | Purpose |
|-------|---------|
| Champion | Champion information and base statistics |
| Item | Item information, availability, and costs |
| Stat | Supported statistic definitions |
| ItemStat | Item statistic modifiers |
| Build | Saved build information |
| BuildItem | Equipment assigned to saved builds |
| DataVersion | Game data and parser version tracking |

The database uses primary keys, foreign keys, composite keys,
and constraints to maintain data integrity.

The ItemStat table resolves the many-to-many relationship
between items and statistics.

The BuildItem table associates items with saved builds while
preserving equipment slot positions.

## Project Structure

```text
LeagueBuildPlanner/
├── assets/
├── src/
│   ├── app/
│   ├── calculations/
│   ├── components/
│   ├── constants/
│   ├── context/
│   ├── database/
│   ├── hooks/
│   ├── services/
│   ├── tests/
│   ├── theme/
│   ├── types/
│   └── utils/
├── app.json
├── package.json
├── package-lock.json
└── README.md
```

## Calculation Limitations

The application calculates statistics using champion base
statistics, champion level scaling, and supported item
stat modifiers.

The following features are outside the current project scope:

- Conditional item passives
- Champion-specific passive interactions
- Runes and stat shards
- Combat simulation
- Damage and DPS simulation
- Build optimization
- Build comparisons

Calculated statistics may therefore differ from actual
in-game statistics.

## Troubleshooting

### Clear the Expo Cache

If the application fails to start or displays outdated code:

```bash
npx expo start --clear
```

### Verify TypeScript

```bash
npx tsc --noEmit
```

### Verify Expo Dependencies

```bash
npx expo install --check
```

### Check Project Configuration

```bash
npx expo-doctor
```

### Web Database Issues

The web version uses Expo SQLite with WebAssembly.

Use a current browser and run the application through the
Expo development server rather than opening exported HTML
files directly.

## Data Sources

Riot Games Data Dragon:
https://developer.riotgames.com/docs/lol

CommunityDragon:
https://www.communitydragon.org/

## Disclaimer

LeagueBuildPlanner is an independent educational project
and is not endorsed by Riot Games.

League of Legends and its associated assets are the property
of their respective owners.
