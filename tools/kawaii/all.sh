# every piece of people and every animal, then the one file the game loads (about 3 minutes)
cd "$(dirname "$0")"; R=$(git rev-parse --show-toplevel); mkdir -p /tmp/work/npz /tmp/work/kwlog
grep -A1 '^@piece' pieces.py | sed -n 's/^def \([a-z0-9_]*\).*/\1/p' | xargs -P 4 -n 4 sh -c 'python3 pieces.py "$@" > /tmp/work/kwlog/$1.txt 2>&1 || { echo "FAILED $*"; tail -3 /tmp/work/kwlog/$1.txt; }' x
python3 kwpets.py > /tmp/work/kwlog/pets.txt 2>&1 || tail -3 /tmp/work/kwlog/pets.txt
python3 pack.py "$R/kawaii.bin"
