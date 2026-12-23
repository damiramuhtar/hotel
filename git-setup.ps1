$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot
if (Test-Path .git) { Write-Host "Git репозиторийі бар. Скрипт тек бір рет орындалады."; exit }
if (-not (git config user.name)) { git config --global user.name (Read-Host "GitHub атыңыз") }
if (-not (git config user.email)) { git config --global user.email (Read-Host "GitHub email") }

function Save($text) { Set-Content -Path js/rules.js -Value $text -Encoding UTF8 }
function Commit($message) { git commit -m $message }

git init -b main
Save "function canCheckIn(room) {`n  return true;`n}"
git add index.html style.css README.md js/rooms.js js/rules.js js/app.js git-setup.ps1
Commit "chore: add hotel room model and interface"

git switch -c feature/check-in
git add js/checkin.js
Commit "feat: add check-in"
git switch main
git merge feature/check-in

git switch -c feature/check-out
git add js/checkout.js
Commit "feat: add check-out"
git switch main
Add-Content README.md "`nМүмкіндіктері: орналастыру, шығару, төлем есептеу." -Encoding UTF8
git add README.md
Commit "docs: describe features"
git merge feature/check-out --no-edit

git switch -c bugfix/room-state
Save "function canCheckIn(room) {`n  return room.status === `"free`";`n}"
git add js/rules.js
Commit "fix: block check-in to busy room"

git switch main
Save "function canCheckIn(room) {`n  return room !== undefined;`n}"
git add js/rules.js
Commit "fix: check that room exists"

git merge bugfix/room-state
git status
Write-Host "`nCONFLICT! js/rules.js файлын VS Code-та ашып, СКРИНШОТ жасаңыз." -ForegroundColor Yellow
Read-Host "Скриншоттан кейін Enter басыңыз (скрипт conflict-ті өзі шешеді)"

Save "function canCheckIn(room) {`n  return room !== undefined && room.status === `"free`";`n}"
git add js/rules.js
Commit "fix: resolve room state merge conflict"

git branch
git log --oneline --graph --all
Write-Host "`nСКРИНШОТ жасаңыз: тармақтар мен граф." -ForegroundColor Yellow

$url = Read-Host "GitHub-тағы бос репозиторий сілтемесін қойыңыз"
git remote add origin $url.Trim()
git push -u origin --all
