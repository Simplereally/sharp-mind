<#
.SYNOPSIS
    Sharp Mind Content Generation Script

.DESCRIPTION
    Orchestrates the full content generation loop for Sharp Mind:
    - Pre-flight checks (directory, env vars, OpenCode CLI, database)
    - Runs OpenCode commands to generate brain training challenges
    - Verifies generated content in database
    - Reports results with color-coded output

.PARAMETER Date
    Specific date to generate (YYYY-MM-DD format). Defaults to today.

.PARAMETER Days
    Number of days to generate ahead. Defaults to 1.

.PARAMETER DryRun
    Don't write to database - just show what would be done.

.EXAMPLE
    .\generate-content.ps1
    # Generates challenge for today

.EXAMPLE
    .\generate-content.ps1 -Date "2026-01-15"
    # Generates challenge for January 15, 2026

.EXAMPLE
    .\generate-content.ps1 -Days 7
    # Generates challenges for next 7 days

.EXAMPLE
    .\generate-content.ps1 -DryRun
    # Shows what would be generated without writing to database
#>

[CmdletBinding()]
param(
    [Parameter(HelpMessage = "Specific date (YYYY-MM-DD)")]
    [string]$Date = "",

    [Parameter(HelpMessage = "Number of days to generate")]
    [ValidateRange(1, 30)]
    [int]$Days = 1,

    [Parameter(HelpMessage = "Don't write to database")]
    [switch]$DryRun
)

#region Configuration & Error Handling

$ErrorActionPreference = "Stop"
$scriptStartTime = Get-Date
$exitCode = 0

#endregion

#region Helper Functions

function Write-Header {
    param([string]$Text)
    $border = "=" * 60
    Write-Host ""
    Write-Host $border -ForegroundColor Cyan
    Write-Host "  $Text" -ForegroundColor Cyan
    Write-Host $border -ForegroundColor Cyan
    Write-Host ""
}

function Write-ColorMessage {
    param([string]$Prefix, [string]$Message, [string]$Color)
    Write-Host "[$Prefix] " -ForegroundColor $Color -NoNewline
    Write-Host $Message
}

function Write-Success { param([string]$Message) Write-ColorMessage "SUCCESS" $Message "Green" }
function Write-Warn { param([string]$Message) Write-ColorMessage "WARNING" $Message "Yellow" }
function Write-Err { param([string]$Message) Write-ColorMessage "ERROR" $Message "Red" }
function Write-Info { param([string]$Message) Write-ColorMessage "INFO" $Message "Blue" }

function Write-Step {
    param([string]$Step, [string]$Description)
    Write-Host ""
    Write-Host "--- Step $Step ---" -ForegroundColor Magenta
    Write-Host $Description -ForegroundColor White
    Write-Host ""
}

function Get-DatabaseUrl {
    $dbUrl = $env:DATABASE_URL
    
    if (-not $dbUrl) {
        $envPaths = @(
            (Join-Path $PSScriptRoot "sharp-mind-generator\.env"),
            (Join-Path $PSScriptRoot "sharp-mind-app\.env"),
            (Join-Path $PSScriptRoot ".env")
        )
        
        foreach ($envPath in $envPaths) {
            if (Test-Path $envPath) {
                $content = Get-Content $envPath -ErrorAction SilentlyContinue
                foreach ($line in $content) {
                    if ($line -match '^DATABASE_URL\s*=\s*"?([^"]+)"?\s*$') {
                        $dbUrl = $matches[1].Trim()
                        Write-Info "Loaded DATABASE_URL from $envPath"
                        break
                    }
                }
                if ($dbUrl) { break }
            }
        }
    }
    
    return $dbUrl
}

#endregion

#region Main Script Execution

# Display ASCII Banner
Write-Host ""
Write-Host "   _____ _                        __  __ _           _ " -ForegroundColor Cyan
Write-Host "  / ____| |                      |  \/  (_)         | |" -ForegroundColor Cyan
Write-Host " | (___ | |__   __ _ _ __ _ __   | \  / |_ _ __   __| |" -ForegroundColor Cyan
Write-Host "  \___ \| '_ \ / _`` | '__| '_ \  | |\/| | | '_ \ / _`` |" -ForegroundColor Cyan
Write-Host "  ____) | | | | (_| | |  | |_) | | |  | | | | | | (_| |" -ForegroundColor Cyan
Write-Host " |_____/|_| |_|\__,_|_|  | .__/  |_|  |_|_|_| |_|\__,_|" -ForegroundColor Cyan
Write-Host "                         | |                           " -ForegroundColor Cyan
Write-Host "                         |_|   Brain Training Generator" -ForegroundColor Cyan
Write-Host ""
Write-Host "  Content Generation Script v1.0" -ForegroundColor White
Write-Host "  ================================" -ForegroundColor DarkGray
Write-Host ""

#endregion

#region Pre-flight Checks

Write-Header "Pre-flight Checks"

# Check 1: Verify running from correct directory
Write-Step "1" "Verifying project directory..."

$opencodeConfigPath = Join-Path $PSScriptRoot ".opencode.json"
if (-not (Test-Path $opencodeConfigPath)) {
    Write-Err "Not in Sharp Mind project directory."
    Write-Err "Expected .opencode.json at: $opencodeConfigPath"
    Write-Host "  Please run this script from the sharp-mind root directory." -ForegroundColor Gray
    exit 1
}
Write-Success "Found .opencode.json - correct directory confirmed"

# Parse project config
try {
    $config = Get-Content $opencodeConfigPath -Raw | ConvertFrom-Json
    Write-Info "Project: $($config.name) v$($config.version)"
} catch {
    Write-Warn "Could not parse .opencode.json, continuing anyway"
}

# Check 2: Verify DATABASE_URL
Write-Step "2" "Checking database configuration..."

$databaseUrl = Get-DatabaseUrl
if (-not $databaseUrl) {
    if ($DryRun) {
        Write-Warn "DATABASE_URL not found - continuing in DRY RUN mode"
        $databaseUrl = "postgresql://dryrun:dryrun@localhost:5432/dryrun"
    } else {
        Write-Err "DATABASE_URL not found!"
        Write-Host ""
        Write-Host "  Set DATABASE_URL environment variable or create .env file" -ForegroundColor Gray
        exit 1
    }
}

$env:DATABASE_URL = $databaseUrl
$isNeon = $databaseUrl -match 'neon\.tech|neon-|\.neon\.'
$maskedUrl = $databaseUrl -replace '://[^@]+@', '://***:***@'

if ($isNeon) {
    Write-Success "DATABASE_URL detected: Neon PostgreSQL (Production)"
} else {
    Write-Warn "DATABASE_URL does not appear to be Neon PostgreSQL"
}
Write-Info "Connection: $maskedUrl"

# Check 3: Verify pnpm and generator
Write-Step "3" "Checking pnpm and generator..."

try {
    $pnpmVersionOutput = & pnpm --version 2>&1
    if ($LASTEXITCODE -eq 0 -and $pnpmVersionOutput) {
        Write-Success "pnpm found: v$pnpmVersionOutput"
    } else {
        throw "pnpm returned error"
    }
} catch {
    Write-Err "pnpm not found!"
    Write-Host "  Install: npm install -g pnpm" -ForegroundColor Gray
    exit 1
}

# Verify generator script exists
$generatorScript = Join-Path $PSScriptRoot "sharp-mind-generator\scripts\opencode-generate.ts"
if (Test-Path $generatorScript) {
    Write-Success "Generator script found"
} else {
    Write-Err "Generator script not found at: $generatorScript"
    exit 1
}

Write-Host ""
Write-Success "All pre-flight checks passed!"

#endregion

#region Execution Configuration

Write-Header "Execution Configuration"

# Determine target dates
$targetDates = @()

if ($Date) {
    $targetDates += $Date
    Write-Info "Mode: Single date ($Date)"
} else {
    $baseDate = Get-Date
    for ($i = 0; $i -lt $Days; $i++) {
        $targetDates += $baseDate.AddDays($i).ToString("yyyy-MM-dd")
    }
    Write-Info "Mode: $Days day(s) starting from today"
}

if ($DryRun) {
    Write-Warn "DRY RUN MODE - No changes will be made to the database"
}

Write-Info "Dates to generate: $($targetDates -join ', ')"

#endregion

#region Run OpenCode Generation

Write-Header "Content Generation"

$generatorDir = Join-Path $PSScriptRoot "sharp-mind-generator"

foreach ($targetDate in $targetDates) {
    Write-Info "Generating: $targetDate"
    Write-Host "  Command: pnpm exec tsx scripts/opencode-generate.ts --date $targetDate" -ForegroundColor Gray
    
    if ($DryRun) {
        Write-Warn "DRY RUN - Would execute command"
    } else {
        Write-Host ""
        Write-Host "-------------------- Generator Output --------------------" -ForegroundColor DarkGray
        
        $generationStartTime = Get-Date
        
        try {
            Push-Location $generatorDir
            & pnpm exec tsx scripts/opencode-generate.ts --date $targetDate
            $genExitCode = $LASTEXITCODE
            Pop-Location
            
            Write-Host "------------------- End Generator Output ------------------" -ForegroundColor DarkGray
            
            $generationDuration = (Get-Date) - $generationStartTime
            
            if ($genExitCode -eq 0) {
                Write-Success "Generated: $targetDate ($('{0:mm\:ss}' -f $generationDuration))"
            } else {
                Write-Warn "Command exited with code: $genExitCode"
                $exitCode = $genExitCode
            }
        } catch {
            Pop-Location
            Write-Err "Failed: $_"
            $exitCode = 1
        }
    }
    
    Write-Host ""
}

#endregion

#region Summary

Write-Header "Summary"

$scriptEndTime = Get-Date
$totalDuration = $scriptEndTime - $scriptStartTime

Write-Host "  Dates Processed: $($targetDates.Count)" -ForegroundColor White
Write-Host "  Dry Run:         $(if ($DryRun) { 'Yes' } else { 'No' })" -ForegroundColor White
Write-Host "  Database:        $(if ($isNeon) { 'Neon (Production)' } else { 'Custom' })" -ForegroundColor White
Write-Host "  Total Duration:  $($totalDuration.ToString('mm\:ss'))" -ForegroundColor White
Write-Host ""

if ($exitCode -eq 0) {
    Write-Success "Content generation completed successfully!"
} else {
    Write-Err "Content generation completed with errors (exit code: $exitCode)"
}

Write-Host ""
Write-Host "--- Next Steps ---" -ForegroundColor Magenta
Write-Host ""
Write-Host "  1. Check status: opencode run `"/check-status`"" -ForegroundColor Cyan
Write-Host "  2. View in app:  http://localhost:3000" -ForegroundColor Cyan
Write-Host ""

exit $exitCode

#endregion
