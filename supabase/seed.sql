-- โครงสร้างการแข่งขันกีฬาสี 2569: 4 สี, 5 กีฬา, 12 รายการ (รันแล้วในโปรเจกต์ sports-results)
begin;
insert into tournaments (name, description) values ('การแข่งขันกีฬาสี 2569', 'การแข่งขันกีฬาสี 4 สี: ชมพู เขียว ส้ม ฟ้า');
insert into sports (name, icon, scoring_unit) values
  ('FUTSAL', '⚽', 'ประตู'), ('BASKETBALL', '🏀', 'แต้ม'), ('VOLLEYBALL', '🏐', 'เซต'), ('BADMINTON', '🏸', 'เกม'), ('E-SPORT', '🎮', 'แต้ม');
insert into teams (tournament_id, name, short_name, color)
select t.id, v.name, v.short_name, v.color from tournaments t,
  (values ('สีชมพู','ชมพู','#ec4899'), ('สีเขียว','เขียว','#16a34a'), ('สีส้ม','ส้ม','#f97316'), ('สีฟ้า','ฟ้า','#0ea5e9')) v(name, short_name, color)
where t.name = 'การแข่งขันกีฬาสี 2569';
insert into events (tournament_id, sport_id, name, category)
select t.id, s.id, v.name, v.category from tournaments t,
  (values ('FUTSAL','FUTSAL ชาย','ชาย'), ('FUTSAL','FUTSAL หญิง','หญิง'),
          ('BASKETBALL','BASKETBALL ชาย','ชาย'), ('BASKETBALL','BASKETBALL หญิง','หญิง'),
          ('VOLLEYBALL','VOLLEYBALL ผสม','ผสม'),
          ('BADMINTON','BADMINTON คู่ชาย','คู่ชาย'), ('BADMINTON','BADMINTON คู่หญิง','คู่หญิง'), ('BADMINTON','BADMINTON คู่ผสม','คู่ผสม'),
          ('E-SPORT','VALORANT',null), ('E-SPORT','ROV',null), ('E-SPORT','FREE FIRE',null), ('E-SPORT','EFOOTBALL',null)) v(sport, name, category)
  join sports s on s.name = v.sport
where t.name = 'การแข่งขันกีฬาสี 2569';
commit;
