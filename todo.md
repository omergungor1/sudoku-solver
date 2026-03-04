Bu nextjs projesi bir sudoku çözücü olacaktır. TAmamen mobil uyumlu olmalıdır. Sayfa ilk açılınca boş bir dudoku tahtası açılmalıdır (9x9 81 kutulu). Altta 1 den 9 a kadar rakamlar listelenmelidir. Kullanıcı sudoku tahtasının ilk rakamlarını girecektir. Ardından bizim solver yazılımımız sudoku kurallarına göre tüm ihtimalleri sıra ile deneyerek sıradaki rakamları tek tek bulacaktır. Eğer bir sonraki adımı çözemezsen uyarı ile bildirebilirsin. Kullanıcı bir kutuyu boşaltabilir veya başka bir numara ile değiştirebilir. Altta 1 den 9 a kadar butonlar olacaktır. Biten rakamlar görünmez olmalıdır. (ÖRn: her rakamdan 9 adet olmalıdır. 9 u da sudoku tahtasına yazılmışsa alttaki butonlardan o rakam silinmelidir.)

Bir buton ekleyebilirsin. Basınca sıradaki yazılabilecek rakamı tahtaya koymalı ve durmalıdır. Sırayla bu butonlar tek tek tüm rakamlar doldurulmalıdır. Eğer çıkmaza girerse, uyuşmazlık olursa (örn: aynı satırda 2 adet aynı rakam gibi) hata ve uyarı vermelisin.

Temel sudoku kuralları geçerlidir: 
- Aynı satır ve sütunda 1-9 arası tüm rakamlar yazılmalıdır. 
- Bir satır veya sütuna aynı rakam iki defa yazılamaz!
- 3x3 olarak toplam 9 adet kutudan oluşur sudoku tahtası. Her biri 3x3 kareden oluşur. Her 3x3 kare içinde yine 1-9 arası tüm rakamları içermelidir. Aynı rakam tekrar edemez. 


-> Çözerken tüm satır ve sütunları kontrol ederek sıradaki rakamı çözüp tahtaya ekleyebilirsin. 
- Rakam rakam sırayla tek tek satır sütunları kontrol ederek o rakamın eklenebileceği sıradaki kutu bulunabilir.
- Burdan da birşey çıkmazsa boş kutular tek tek kontrol edilir. Bu kutuya hangi rakam eklenebilir diye? o kutunun atır ve sütunundaki ve içinde bulunduğu 3x3 kutu içinde her rakam tekrarsız olmalıdır. Sırayla boş kutulara tek tek rakamları deneyerek test edebilirsin. 

*Unutma her kutuya sadece 1 rakam gelebilir. Kesin değilse bir rakam boş kutuya koymamalısın!

-> Bu gibi kontrolleri yaparak sırayla tüm rakamları bulmalıyız.

! Eklenti tamamen mobil uyumlu olmalıdır. 