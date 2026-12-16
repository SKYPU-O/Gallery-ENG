-- ลบข้อมูลตัวอย่างจาก supabase/seed.sql ทั้งหมด
begin;
delete from match_events where match_id in (select m.id from matches m join events e on e.id = m.event_id join tournaments t on t.id = e.tournament_id where t.name = 'กีฬาสีประจำปี 2569 (ตัวอย่าง)');
delete from match_participants where match_id in (select m.id from matches m join events e on e.id = m.event_id join tournaments t on t.id = e.tournament_id where t.name = 'กีฬาสีประจำปี 2569 (ตัวอย่าง)');
delete from matches where event_id in (select e.id from events e join tournaments t on t.id = e.tournament_id where t.name = 'กีฬาสีประจำปี 2569 (ตัวอย่าง)');
delete from event_rosters where event_id in (select e.id from events e join tournaments t on t.id = e.tournament_id where t.name = 'กีฬาสีประจำปี 2569 (ตัวอย่าง)');
delete from athletes where team_id in (select tm.id from teams tm join tournaments t on t.id = tm.tournament_id where t.name = 'กีฬาสีประจำปี 2569 (ตัวอย่าง)');
delete from events where tournament_id in (select id from tournaments where name = 'กีฬาสีประจำปี 2569 (ตัวอย่าง)');
delete from teams where tournament_id in (select id from tournaments where name = 'กีฬาสีประจำปี 2569 (ตัวอย่าง)');
delete from sports s where s.name in ('ฟุตบอล', 'บาสเกตบอล', 'วอลเลย์บอล', 'กรีฑา') and not exists (select 1 from events e where e.sport_id = s.id);
delete from tournaments where name = 'กีฬาสีประจำปี 2569 (ตัวอย่าง)';
commit;
