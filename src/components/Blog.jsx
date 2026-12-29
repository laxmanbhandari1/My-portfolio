"use client";
import { useEffect } from "react";
import { posts } from "@/lib/data";
import { SplitReveal } from "./ui/SplitReveal";
import { PageTurnBook } from "./ui/PageTurnBook";

const covers = ["/projects/byaparhub.png", "/projects/cyberdefend.png", "/projects/society.png"];
const projectNames = ["ByaparHub", "CyberDefend Runner", "SocietysubidhaHub"];
export function Blog() {
  useEffect(() => {
    // Decode the next photographs ahead of a physical page turn.
    const pictures=covers.map(src=>{const img=new Image();img.src=src;return img;});
    return ()=>pictures.forEach(img=>{img.onload=null;});
  },[]);
  const pages = posts.flatMap((post, i) => [
    <article key={post.index + "-image"} className="blog-plate">
      <div className="blog-plate-meta"><span>Project journal</span><span>{post.index}</span></div>
      <figure className="blog-photo">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={covers[i]} alt={projectNames[i]} draggable="false" />
        <figcaption>{projectNames[i]}</figcaption>
      </figure>
    </article>,
    <article key={post.index + "-text"} className="blog-entry">
      <span className="journal-byline">{post.date} <span aria-hidden="true">·</span> {post.read} read</span>
      <h3>{post.title}<span>.</span></h3>
      <p>{post.blurb}</p>
      <div className="blog-entry-tags">{post.tags.map(tag => <span key={tag}>{tag}</span>)}</div>
      <a className="blog-read" href={post.href} target="_blank" rel="noreferrer">Read article <span aria-hidden="true">↗</span></a>
    </article>,
  ]);
  return (
    <section className="section blog-notebook" id="blog">
      <div className="section-head container">
        <div className="eyebrow-row"><span className="tick" /><span className="mono"><span className="num">{"// 04"}</span> — Writing</span></div>
        <SplitReveal as="h2" className="section-title" text="From the blog." />
      </div>
      <div className="container blog-book-container">
        <PageTurnBook pages={pages} label="Blog notebook" variant="blog" />
      </div>
    </section>
  );
}
