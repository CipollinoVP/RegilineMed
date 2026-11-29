import hashlib

digest = hashlib.sha256("Shtergres-Miusinsk1".encode("utf-8")).hexdigest()
print(digest)