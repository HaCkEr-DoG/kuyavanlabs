#!/bin/zsh
set -eu
cd "${0:A:h}"
umask 077
folder=$(osascript -e 'POSIX path of (choose folder with prompt "Select a private folder in Google Drive for Kuyavan Labs customer enquiries")')
mkdir -p private
if [[ -e "${folder}Kuyavan Enquiries.xlsx" ]] && ! cmp -s "private/Kuyavan Enquiries.xlsx" "${folder}Kuyavan Enquiries.xlsx"; then
  echo "Choose a folder without an existing Kuyavan Enquiries.xlsx file."
  exit 1
fi
printf '%s' "$folder" > private/drive-folder.tmp
mv private/drive-folder.tmp private/drive-folder
echo "Folder saved. With Start Store running, check Google Drive for Kuyavan Enquiries.xlsx within one minute."
