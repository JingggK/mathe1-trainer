import test from 'node:test';
import assert from 'node:assert/strict';
import { Env, parse, check, format } from '../js/matlab.js';
const val = (code, v = 'ans') => { const e = new Env(); e.run(parse(code)); return format(e.vars[v].val).replace(/\s+/g, ' ').trim(); };
const ok = (r, a, o) => { const c = check(r, a, o); assert.ok(c.ok, `${a} sollte gelten: ${c.msg}`); };
const no = (r, a, o, re) => { const c = check(r, a, o); assert.ok(!c.ok, `${a} sollte falsch sein`); if (re) assert.match(c.msg, re); };
test('Rechnen', () => {
  assert.equal(val('2+3*4^2'), '50'); assert.equal(val('-2^2'), '-4'); assert.equal(val("a=[1 2 3]'; a(2)"), '2');
  assert.equal(val('[1 -2]'), '1 -2'); assert.equal(val('[1 - 2]'), '-1'); assert.equal(val('[1 2;3 4]*[1;1]'), '3 7');
  assert.equal(val("cumsum((1:4)')"), '1 3 6 10'); assert.equal(val('x=3; x+1'), '4'); assert.equal(val('inv([2 0;0 4])'), '0.5000 0 0 0.2500');
  assert.equal(val('s=0; for k=1:4\n s=s+k;\nend\ns', 's'), '10'); assert.equal(val('if 2>1\n a=5;\nelse\n a=6;\nend', 'a'), '5');
  assert.equal(val('abs(3+4i)'), '5'); assert.equal(val('cross([1;0;0],[0;1;0])'), '0 0 1'); assert.equal(val('rank([1 2;2 4])'), '1');
  assert.equal(val('2^-1'), '0.5000'); assert.equal(val("[1 2 3].*[1 2 3]"), '1 4 9'); assert.equal(val('a=[4 5 6]; a(end)'), '6');
  assert.equal(val('xt=zeros(2,2); xt(:,1)=[3;4]', 'xt'), '3 0 4 0');
});
test('Fehler verständlich', () => {
  assert.throws(() => val('[1 2 3]^2'), /\.\^/); assert.throws(() => val('(1+2'), /Klammer/); assert.throws(() => val('2x'), /Rechenzeichen/);
  assert.throws(() => val('a=[1 2]; a(0)'), /zählt ab 1/); assert.throws(() => val('N=3; n'), /Groß/);
});
test('Antworten vergleichen', () => {
  const s = "N=12\nn=(1:N)'";
  ok("n = (1:1:N)'", "n=[1:N]'", { setup: 'N=12' }); no("n = (1:1:N)'", 'n = 1:N', { setup: 'N=12' });
  ok('a1n = n.^2 - 1*n - 5', 'a1n = n.*(n-1)-5;', { setup: s }); no('a1n = n.^2', 'a1n = n^2', { setup: s }, /\.\^/); no('Sn = cumsum(an)', 'sn = cumsum(an)', { setup: `${s}\nan=n` }, /Sn/);
  ok('syms k K integer positive', 'syms K k positive integer'); no('syms x real', 'syms x', {}, /real/);
  const k = 'syms k K integer positive\nN=12\nak=k^2-1';
  ok('SK = symsum(ak,1,K)', 'SK = symsum(ak,k,1,K)', { setup: k }); no('SK = symsum(ak,1,K)', 'SK = symsum(ak,0,K)', { setup: k });
  ok('SN = subs(SK,K,N)', 'SN = subs(SK,K,12)', { setup: `${k}\nSK=symsum(ak,1,K)` }); no('SN = subs(SK,K,N)', 'SN = subs(SK,N,K)', { setup: `${k}\nSK=symsum(ak,1,K)` });
  const f = 'syms x real\nsyms f(x)\nf(x)=x^3-x';
  ok('d1f(x) = diff(f(x),x,1)', 'd1f(x) = diff(f,x)', { setup: f }); ok('d1f(x) = diff(f(x),x,1)', 'd1f(x) = 3*x^2-1', { setup: f }); no('d1f(x) = diff(f(x),x,1)', 'd1f(x) = diff(f(x),x,2)', { setup: f });
  ok('x0 = solve(f(x) == 0,x)', 'x0 = solve(f(x),x)', { setup: f }); ok('x0 = solve(f(x) == 0,x)', 'x0=solve(0==x^3-x,x)', { setup: f }); no('x0 = solve(f(x) == 0,x)', 'x0 = solve(f(x) == 1,x)', { setup: f });
  ok('a = sym([1; 0; -1])', "a = sym([1 0 -1]')"); no('a = sym([1; 0; -1])', 'a = [1;0;-1]', {}, /sym/); no('a = sym([1; 0; -1])', 'a = sym([1 0 -1])');
  no("s4 = stem(n,Sn,'filled')", 's4 = stem(n,Sn)', { setup: `${s}\nSn=cumsum(n)` }, /filled/); ok('p = plot(n,Sn)', "p = plot(n,Sn,'r')", { setup: `${s}\nSn=cumsum(n)` }); no("s4 = stem(n,Sn,'filled')", 's4 = stem(Sn,n)', { setup: `${s}\nSn=cumsum(n)` });
  const v = 'a=sym([1;2;3])\nb=sym([0;1;5])\nbNorm=norm(b)\naDotb=dot(a,b)';
  ok('ab = aDotb/(bNorm^2)*b', 'ab = dot(a,b)/dot(b,b)*b', { setup: v }); ok('SN == 3', '3 == SN', { setup: 'SN=7' }); no('SN == 3', 'SN = 3', { setup: 'SN=7' }, /==/);
  ok('isAlways(d1f(x) > 0)', 'isAlways(0 < d1f(x))', { setup: `${f}\nd1f(x)=diff(f(x),x,1)` }); no('isAlways(d1f(x) > 0)', 'd1f(x) > 0', { setup: `${f}\nd1f(x)=diff(f(x),x,1)` });
  ok('[S,D] = eig(A)', '[S, D]=eig(A);', { setup: 'A=sym([1 2;3 4])' }); no('[S,D] = eig(A)', '[D,S] = eig(A)', { setup: 'A=sym([1 2;3 4])' });
  ok('F(x) = int(f(x),x)', 'F(x) = x^4/4-x^2/2', { setup: f }); ok("quiver(0,0,x0(1),x0(2),'y','AutoScale','off')", "quiver(0,0,x0(1),x0(2),'AutoScale','off')", { setup: 'x0=sym([1;3])' });
  ok('xt(:,t) = A*xt(:,t-1)', 'xt(:,t)=A*xt(:,t-1);', { setup: 'A=[1 2;3 4]\nxt=zeros(2,5)\nxt(:,1)=[1;2]\nt=2' });
});
