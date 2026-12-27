import { useState } from 'react';
import { router, type Href } from 'expo-router';
import { Pressable, Text, View } from 'react-native';
import { caseStats, fmt, matchProblems } from '@autolog/core';
import { useExplore } from '@/lib/explore';
import { useI18n } from '@/lib/i18n';
import { useColors } from '@/lib/theme';
import { Icon, type IconName } from '@/ui/icon';
import { Button, Card, Field, H1, List, ListItem, P, Row, Screen, Section } from '@/ui/kit';
import { SampleBanner } from '@/ui/explore';

export default function Explore() {
  const c = useColors();
  const { t, lang } = useI18n();
  const x = useExplore();
  const [q, setQ] = useState('');
  const [miss, setMiss] = useState(false);
  const search = () => {
    const hit = matchProblems(q, x.problems)[0];
    if (hit) { setMiss(false); router.push({ pathname: '/explore/problem', params: { key: hit.key, q } }); } else setMiss(true);
  };
  const tiles: [IconName, string, string, Href][] = [
    ['wrench', t.carFixes, t.carFixesSub, { pathname: '/explore/problem', params: { key: x.problems[0].key } }],
    ['users', t.community, t.communitySub, '/explore/community'],
    ['store', t.workshops, t.workshopsSub, '/explore/workshops'],
    ['coin', t.costCompare, t.costCompareSub, '/explore/costs'],
  ];
  const saved = x.mine.savedWs.length + x.mine.savedCases.length;
  return (
    <Screen>
      <H1>{t.explore}</H1>
      <P muted>{t.exploreSub}</P>
      <SampleBanner />
      <Card style={{ gap: 10 }}>
        <Field label={t.describeProblem} value={q} onChangeText={(v) => { setQ(v); setMiss(false); }} placeholder={t.problemPh} onSubmitEditing={search} returnKeyType="search" />
        {miss && <P muted small>{t.noProblemMatch}</P>}
        <Button title={t.findFixes} onPress={search} disabled={!q.trim()} />
      </Card>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
        {tiles.map(([icon, title, sub, href]) => (
          <Pressable key={title} accessibilityRole="button" onPress={() => router.push(href)} style={({ pressed }) => ({ width: '48%', flexGrow: 1, padding: 14, gap: 6, borderRadius: 16, borderWidth: 1, borderColor: c.ln, backgroundColor: c.sf, opacity: pressed ? 0.7 : 1 })}>
            <Icon name={icon} color={c.ac} />
            <Text style={{ color: c.tx, fontSize: 15, fontWeight: '700' }}>{title}</Text>
            <Text style={{ color: c.mu, fontSize: 12, lineHeight: 16 }}>{sub}</Text>
          </Pressable>
        ))}
      </View>
      <Section title={t.trending} />
      <List>
        {x.problems.map((p, i) => {
          const st = caseStats(x.cases.filter((k) => k.problem === p.key));
          return <ListItem key={p.key} icon="alert" title={p.title[lang]} sub={`${st.count} ${t.casesN} · ${st.resolvedPct}% ${t.resolved} · ${t.median} ${fmt.sar(st.medianSar, lang)}`} onPress={() => router.push({ pathname: '/explore/problem', params: { key: p.key } })} last={i === x.problems.length - 1} />;
        })}
      </List>
      <Row><Button kind="secondary" title={`${t.saved} (${saved})`} onPress={() => router.push('/explore/saved')} /></Row>
    </Screen>
  );
}
