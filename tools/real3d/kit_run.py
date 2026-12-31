import sys; from kit import *; import kit_shop
for m in ('kit_wh', 'kit_lounge', 'kit_street', 'kit_city', 'kit_river', 'kit_food'):
    try: __import__(m)
    except ModuleNotFoundError: pass
build(sys.argv[1], sys.argv[2:] or None)
