import { useState } from 'react';
import { BookOpen, CheckCircle2, Clock, GraduationCap, Star, Users } from 'lucide-react';
import { INITIAL_COURSES } from '../data/initialData';
import { useMarket } from '../context/MarketContext';
import { formatCount, formatToman, toPersianDigits } from '../utils/format';
import { SafeImage } from './SafeImage';

export function LearningView() {
  const { enrolledCourses, enrollCourse } = useMarket();
  const [expandedId, setExpandedId] = useState<string | null>(INITIAL_COURSES[0].id);

  return (
    <main className="flex-1 max-w-7xl w-full mx-auto px-4 lg:px-6 py-8">
      {/* Header Banner */}
      <section className="bg-gradient-to-l from-primary to-primary-container text-on-primary rounded-[20px] p-6 lg:p-10 mb-8 flex flex-wrap items-center justify-between gap-6 shadow-md">
        <div className="flex flex-col gap-3 max-w-2xl">
          <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-secondary-container">
            <GraduationCap className="w-4 h-4" aria-hidden="true" />
            <span>آکادمی مارکت‌پلاس</span>
          </span>
          <h1 className="text-[26px] lg:text-[34px] font-extrabold leading-tight">
            دوره‌های آموزشی کاربردی هم‌مسیر با خرید هوشمند
          </h1>
          <p className="text-[14px] lg:text-[15px] leading-7 text-on-primary-container">
            علاوه بر تهیه ابزارهای دیجیتال، مهارت استفاده حرفه‌ای از آن‌ها را با مدرسان باتجربه
            بیاموزید. کد تخفیف <span className="font-mono font-semibold text-on-primary">LEARN25</span>{' '}
            برای دوره‌های این فصل فعال است.
          </p>
        </div>

        <div className="bg-primary px-6 py-4 rounded-[16px] flex flex-col gap-1 text-center min-w-[180px]">
          <span className="text-[28px] font-extrabold tabular-nums">
            {formatCount(enrolledCourses.length)}
          </span>
          <span className="text-[12px] text-on-primary-container">دوره‌های ثبت‌نام‌شده شما</span>
        </div>
      </section>

      {/* Courses Grid */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
        {INITIAL_COURSES.map((course) => {
          const isEnrolled = enrolledCourses.includes(course.id);
          const isExpanded = expandedId === course.id;

          return (
            <article
              key={course.id}
              className="bg-surface-container-lowest rounded-[20px] border border-outline-variant shadow-sm hover:shadow-md transition-shadow overflow-hidden flex flex-col"
            >
              <div className="relative h-52 bg-surface-container-low overflow-hidden">
                <SafeImage
                  src={course.image}
                  alt={course.title}
                  className="w-full h-full object-cover"
                />
                <span className="absolute top-3 start-3 px-3 py-1 rounded-full bg-surface-container-lowest/95 text-primary text-[11px] font-semibold">
                  {course.category}
                </span>
              </div>

              <div className="p-5 flex flex-col justify-between gap-4 flex-1">
                <div className="flex flex-col gap-2.5">
                  <h2 className="text-[17px] font-bold text-primary leading-7">{course.title}</h2>
                  <p className="text-[13px] leading-6 text-on-surface-variant">
                    {course.description}
                  </p>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[12px] text-on-surface-variant pt-1">
                    <span className="inline-flex items-center gap-1">
                      <BookOpen className="w-3.5 h-3.5 text-secondary" aria-hidden="true" />
                      <span>{formatCount(course.lessons)} جلسه</span>
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-secondary" aria-hidden="true" />
                      <span>{course.duration}</span>
                    </span>
                    <span className="inline-flex items-center gap-1 tabular-nums">
                      <Users className="w-3.5 h-3.5 text-secondary" aria-hidden="true" />
                      <span>{formatCount(course.students)} دانشجو</span>
                    </span>
                    <span className="inline-flex items-center gap-1 tabular-nums">
                      <Star className="w-3.5 h-3.5 text-warning fill-warning" aria-hidden="true" />
                      <span>{toPersianDigits(course.rating)}</span>
                    </span>
                  </div>

                  <p className="text-[12px] text-on-surface font-medium">
                    مدرس: <span className="text-on-surface-variant">{course.instructor}</span> · سطح:{' '}
                    <span className="text-on-surface-variant">{course.level}</span>
                  </p>

                  {isExpanded && (
                    <div className="mt-1 p-3.5 rounded-[12px] bg-surface-container-low border border-outline-variant flex flex-col gap-1.5">
                      <span className="text-[12px] font-semibold text-primary">
                        سرفصل‌های کلیدی دوره:
                      </span>
                      <ul className="flex flex-col gap-1 text-[12px] text-on-surface-variant list-disc list-inside">
                        {course.syllabus.map((s) => (
                          <li key={s}>{s}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-outline-variant">
                  <div className="flex flex-col">
                    <span className="text-[11px] text-on-surface-variant">شهریه دوره</span>
                    <span className="text-[16px] font-bold text-primary tabular-nums">
                      {formatToman(course.price)}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setExpandedId(isExpanded ? null : course.id)}
                      className="px-3.5 py-2 rounded-[10px] border border-outline-variant text-[12px] font-semibold text-on-surface hover:bg-surface-container-low cursor-pointer"
                    >
                      {isExpanded ? 'بستن سرفصل' : 'مشاهده سرفصل'}
                    </button>
                    <button
                      type="button"
                      onClick={() => enrollCourse(course.id, course.title)}
                      className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-[10px] text-[12px] font-semibold transition-colors cursor-pointer ${
                        isEnrolled
                          ? 'bg-success-container text-on-success-container'
                          : 'bg-secondary text-on-secondary hover:bg-primary-container'
                      }`}
                    >
                      {isEnrolled && <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />}
                      <span>{isEnrolled ? 'ثبت‌نام شده' : 'ثبت‌نام در دوره'}</span>
                    </button>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </section>
    </main>
  );
}
