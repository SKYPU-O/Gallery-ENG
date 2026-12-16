-- ข้อมูลตัวอย่างสำหรับทดลองเว็บ (กีฬาสี 4 สี)
-- รันใน Supabase SQL Editor ได้เลย ลบทิ้งได้ด้วยไฟล์ supabase/remove-seed.sql
begin;

insert into tournaments (name, description, location, start_date, end_date)
values ('กีฬาสีประจำปี 2569 (ตัวอย่าง)', 'ข้อมูลตัวอย่างสำหรับทดลองเว็บไซต์', 'สนามกีฬากลาง', current_date - 1, current_date + 2);

insert into sports (name, icon, scoring_unit) values
  ('ฟุตบอล', '⚽', 'ประตู'),
  ('บาสเกตบอล', '🏀', 'แต้ม'),
  ('วอลเลย์บอล', '🏐', 'เซต'),
  ('กรีฑา', '🏃', 'วินาที');

insert into teams (tournament_id, name, short_name, color)
select t.id, v.name, v.short_name, v.color
from tournaments t,
  (values ('สีแดง', 'แดง', '#dc2626'), ('สีน้ำเงิน', 'น้ำเงิน', '#2563eb'),
          ('สีเขียว', 'เขียว', '#16a34a'), ('สีเหลือง', 'เหลือง', '#eab308')) v(name, short_name, color)
where t.name = 'กีฬาสีประจำปี 2569 (ตัวอย่าง)';

insert into events (tournament_id, sport_id, name, category)
select t.id, s.id, v.name, v.category
from tournaments t,
  (values ('ฟุตบอล', 'ฟุตบอล 11 คน', 'ชาย'), ('บาสเกตบอล', 'บาสเกตบอล', 'หญิง'),
          ('วอลเลย์บอล', 'วอลเลย์บอล', 'ชาย'), ('กรีฑา', 'วิ่ง 100 เมตร', 'ชาย')) v(sport, name, category)
  join sports s on s.name = v.sport
where t.name = 'กีฬาสีประจำปี 2569 (ตัวอย่าง)';

-- นักกีฬาทีมละ 4 คน
insert into athletes (team_id, full_name, nickname)
select tm.id, v.full_name, v.nickname
from (values
  ('สีแดง', 'สมชาย ใจดี', 'ชาย'), ('สีแดง', 'ธนพล ศรีสุข', 'ต้น'), ('สีแดง', 'กมลชนก แก้วงาม', 'แพรว'), ('สีแดง', 'ปิยะนุช มีสุข', 'นุช'),
  ('สีน้ำเงิน', 'วีระพงษ์ ทองดี', 'วี'), ('สีน้ำเงิน', 'อนุชา บุญมา', 'นุ'), ('สีน้ำเงิน', 'สุภาวดี รักไทย', 'ปลา'), ('สีน้ำเงิน', 'ชลธิชา พรหมมา', 'ชล'),
  ('สีเขียว', 'ณัฐวุฒิ สายทอง', 'ณัฐ'), ('สีเขียว', 'กิตติพัฒน์ ชัยมงคล', 'กิต'), ('สีเขียว', 'พิมพ์ชนก วงศ์ใหญ่', 'พิมพ์'), ('สีเขียว', 'จิราพร สุขสันต์', 'จิ'),
  ('สีเหลือง', 'ภานุวัฒน์ แสงทอง', 'ภู'), ('สีเหลือง', 'ศุภชัย ปัญญาดี', 'ศุภ'), ('สีเหลือง', 'อรอุมา ดวงดี', 'อร'), ('สีเหลือง', 'นันทนา ศรีงาม', 'นัน')
) v(team, full_name, nickname)
join teams tm on tm.name = v.team;

-- ลงทะเบียนนักกีฬาในรายการ: ผู้ชาย 2 คนแรกเล่นฟุตบอล/วอลเลย์/วิ่ง ผู้หญิง 2 คนหลังเล่นบาส
insert into event_rosters (event_id, team_id, athlete_id, jersey_number, position, is_captain)
select e.id, a.team_id, a.id, (row_number() over (partition by e.id, a.team_id order by a.id))::text,
       case when e.name = 'ฟุตบอล 11 คน' then (array['กองหน้า','ผู้รักษาประตู'])[(row_number() over (partition by e.id, a.team_id order by a.id))::int] end,
       row_number() over (partition by e.id, a.team_id order by a.id) = 1
from athletes a
join events e on (e.category = 'ชาย' and a.nickname in ('ชาย','ต้น','วี','นุ','ณัฐ','กิต','ภู','ศุภ'))
              or (e.category = 'หญิง' and a.nickname in ('แพรว','นุช','ปลา','ชล','พิมพ์','จิ','อร','นัน'));

-- แมตช์
insert into matches (event_id, round, venue, scheduled_at, started_at, ended_at, status, period)
select e.id, v.round, v.venue, now() + v.offset_time,
       case when v.status in ('live','finished') then now() + v.offset_time end,
       case when v.status = 'finished' then now() + v.offset_time + interval '1 hour' end,
       v.status::match_status, v.period
from (values
  ('ฟุตบอล 11 คน', 'รอบแรก นัดที่ 1', 'สนามฟุตบอล', interval '-1 day', 'finished', null),
  ('ฟุตบอล 11 คน', 'รอบแรก นัดที่ 2', 'สนามฟุตบอล', interval '-30 minutes', 'live', 'ครึ่งหลัง'),
  ('ฟุตบอล 11 คน', 'รอบชิงชนะเลิศ', 'สนามฟุตบอล', interval '1 day', 'scheduled', null),
  ('บาสเกตบอล', 'รอบแรก', 'โรงยิม', interval '-10 minutes', 'live', 'ควอเตอร์ 3'),
  ('บาสเกตบอล', 'รอบชิงชนะเลิศ', 'โรงยิม', interval '3 hours', 'scheduled', null),
  ('วอลเลย์บอล', 'รอบแรก', 'สนามวอลเลย์บอล', interval '-1 day 2 hours', 'finished', null),
  ('วอลเลย์บอล', 'รอบแรก', 'สนามวอลเลย์บอล', interval '2 hours', 'scheduled', null),
  ('วิ่ง 100 เมตร', 'รอบชิงชนะเลิศ', 'ลู่วิ่ง', interval '-1 day 4 hours', 'finished', null)
) v(event, round, venue, offset_time, status, period)
join events e on e.name = v.event;

-- ทีมในแต่ละแมตช์ (side 1 = เจ้าบ้าน, 2 = ทีมเยือน)
insert into match_participants (match_id, team_id, side, score, is_winner, result_rank)
select m.id, tm.id, v.side, v.score, v.is_winner, v.rank
from (values
  ('ฟุตบอล 11 คน', 'รอบแรก นัดที่ 1', 'สีแดง', 1, 2, true, null),
  ('ฟุตบอล 11 คน', 'รอบแรก นัดที่ 1', 'สีน้ำเงิน', 2, 1, false, null),
  ('ฟุตบอล 11 คน', 'รอบแรก นัดที่ 2', 'สีเขียว', 1, 1, null, null),
  ('ฟุตบอล 11 คน', 'รอบแรก นัดที่ 2', 'สีเหลือง', 2, 0, null, null),
  ('ฟุตบอล 11 คน', 'รอบชิงชนะเลิศ', 'สีแดง', 1, 0, null, null),
  ('ฟุตบอล 11 คน', 'รอบชิงชนะเลิศ', 'สีเขียว', 2, 0, null, null),
  ('บาสเกตบอล', 'รอบแรก', 'สีน้ำเงิน', 1, 38, null, null),
  ('บาสเกตบอล', 'รอบแรก', 'สีเหลือง', 2, 41, null, null),
  ('บาสเกตบอล', 'รอบชิงชนะเลิศ', 'สีแดง', 1, 0, null, null),
  ('บาสเกตบอล', 'รอบชิงชนะเลิศ', 'สีเขียว', 2, 0, null, null),
  ('วอลเลย์บอล', 'รอบแรก', 'สีเขียว', 1, 3, true, null),
  ('วอลเลย์บอล', 'รอบแรก', 'สีแดง', 2, 1, false, null),
  ('วิ่ง 100 เมตร', 'รอบชิงชนะเลิศ', 'สีน้ำเงิน', null, 12, true, 1),
  ('วิ่ง 100 เมตร', 'รอบชิงชนะเลิศ', 'สีแดง', null, 12, false, 2),
  ('วิ่ง 100 เมตร', 'รอบชิงชนะเลิศ', 'สีเหลือง', null, 13, false, 3),
  ('วิ่ง 100 เมตร', 'รอบชิงชนะเลิศ', 'สีเขียว', null, 13, false, 4)
) v(event, round, team, side, score, is_winner, rank)
join events e on e.name = v.event
join matches m on m.event_id = e.id and m.round = v.round
  and (v.event <> 'วอลเลย์บอล' or m.status = 'finished')
join teams tm on tm.name = v.team;

-- วอลเลย์บอลนัดที่ยังไม่แข่ง
insert into match_participants (match_id, team_id, side)
select m.id, tm.id, v.side
from (values ('สีน้ำเงิน', 1), ('สีเหลือง', 2)) v(team, side)
join events e on e.name = 'วอลเลย์บอล'
join matches m on m.event_id = e.id and m.status = 'scheduled'
join teams tm on tm.name = v.team;

-- เหตุการณ์ในแมตช์ฟุตบอลที่กำลังแข่ง
insert into match_events (match_id, team_id, athlete_id, event_type, minute, points, description)
select m.id, tm.id, a.id, v.event_type, v.minute, v.points, v.description
from (values
  ('สีเขียว', 'ณัฐวุฒิ สายทอง', 'ประตู', '23''', 1, 'ยิงไกลนอกกรอบเขตโทษ'),
  ('สีเหลือง', 'ศุภชัย ปัญญาดี', 'ใบเหลือง', '41''', null, 'ทำฟาวล์')
) v(team, athlete, event_type, minute, points, description)
join events e on e.name = 'ฟุตบอล 11 คน'
join matches m on m.event_id = e.id and m.status = 'live'
join teams tm on tm.name = v.team
join athletes a on a.full_name = v.athlete;

commit;
