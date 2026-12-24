CREATE TABLE IF NOT EXISTS event_versions (
  revision TEXT NOT NULL,
  id INTEGER NOT NULL,
  payload TEXT NOT NULL CHECK(json_valid(payload) AND json_extract(payload,'$.id')=id),
  PRIMARY KEY(revision,id)
);
CREATE TABLE IF NOT EXISTS catalog_meta (
  id INTEGER PRIMARY KEY CHECK(id=1),
  revision TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
