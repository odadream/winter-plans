import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {validate} from './validate-catalog.mjs';
const catalog=validate(JSON.parse(fs.readFileSync(process.argv[2]||'data/catalog.json','utf8')));
const q=s=>"'"+s.replaceAll("'","''")+"'";
const revision=createHash('sha256').update(JSON.stringify(catalog.events)).digest('hex');
console.log('-- Reviewed public snapshot; no local-plan data.\n-- Stage immutable event rows then atomically switch active revision. No deletion.');
for(const row of catalog.events)console.log('INSERT OR IGNORE INTO event_versions(revision,id,payload) VALUES('+q(revision)+','+row.id+','+q(JSON.stringify(row))+');');
console.log('INSERT INTO catalog_meta(id,revision,updated_at) SELECT 1,'+q(revision)+','+q(catalog.updated_at)+' WHERE (SELECT COUNT(*) FROM event_versions WHERE revision='+q(revision)+')='+catalog.events.length+' ON CONFLICT(id) DO UPDATE SET revision=excluded.revision,updated_at=excluded.updated_at;');
