-- blog_posts.updated_at — 글의 제목 · 설명 · 본문이 실제로 바뀐 때. 구조화 데이터 Article.dateModified 가 읽는다.
-- 비어 있으면 '수정한 적 없음'(화면은 published_at 을 쓴다). 썸네일 · 태그 · 일시정지 변경은 글 수정으로 치지 않는다.

ALTER TABLE blog_posts ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ;

CREATE OR REPLACE FUNCTION blog_posts_touch_updated_at() RETURNS trigger
LANGUAGE plpgsql SET search_path = '' AS $$
BEGIN
  IF (NEW.title, NEW.description, NEW.content) IS DISTINCT FROM (OLD.title, OLD.description, OLD.content) THEN
    NEW.updated_at := now();
  END IF;
  RETURN NEW;
END $$;

DROP TRIGGER IF EXISTS blog_posts_touch_updated_at ON blog_posts;
CREATE TRIGGER blog_posts_touch_updated_at BEFORE UPDATE ON blog_posts
  FOR EACH ROW EXECUTE FUNCTION blog_posts_touch_updated_at();

NOTIFY pgrst, 'reload schema';
