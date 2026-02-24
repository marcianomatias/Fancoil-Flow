import React from 'react';
import { Document, Page, Text, View, StyleSheet, Font } from '@react-pdf/renderer';
import { VelocityPoint, CalculationResults } from '../types';

// Register a clean font
Font.register({
  family: 'Helvetica',
  fonts: [
    { src: 'https://cdn.jsdelivr.net/npm/@canvas-fonts/helvetica@1.0.4/Helvetica.ttf' },
    { src: 'https://cdn.jsdelivr.net/npm/@canvas-fonts/helvetica@1.0.4/Helvetica-Bold.ttf', fontWeight: 'bold' }
  ]
});

const styles = StyleSheet.create({
  page: {
    padding: 40,
    fontFamily: 'Helvetica',
    fontSize: 10,
    color: '#141414',
  },
  header: {
    marginBottom: 20,
    borderBottom: 2,
    borderBottomColor: '#141414',
    paddingBottom: 10,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  subtitle: {
    fontSize: 10,
    opacity: 0.5,
    marginTop: 4,
  },
  section: {
    marginTop: 20,
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: 'bold',
    textTransform: 'uppercase',
    backgroundColor: '#141414',
    color: '#fff',
    padding: 4,
    marginBottom: 10,
  },
  row: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    paddingVertical: 6,
  },
  label: {
    width: 150,
    fontWeight: 'bold',
  },
  value: {
    flex: 1,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 10,
  },
  gridItem: {
    width: '25%',
    padding: 10,
    borderWidth: 1,
    borderColor: '#eee',
    textAlign: 'center',
  },
  gridLabel: {
    fontSize: 8,
    opacity: 0.5,
    marginBottom: 2,
  },
  gridValue: {
    fontSize: 12,
    fontWeight: 'bold',
  },
  footer: {
    position: 'absolute',
    bottom: 40,
    left: 40,
    right: 40,
    textAlign: 'center',
    fontSize: 8,
    opacity: 0.3,
    borderTopWidth: 1,
    borderTopColor: '#eee',
    paddingTop: 10,
  }
});

interface ReportPDFProps {
  equipmentTag: string;
  width: string;
  height: string;
  results: CalculationResults;
  velocities: VelocityPoint[];
}

export const ReportPDF: React.FC<ReportPDFProps> = ({
  equipmentTag,
  width,
  height,
  results,
  velocities
}) => (
  <Document>
    <Page size="A4" style={styles.page}>
      <View style={styles.header}>
        <Text style={styles.title}>Fancoil Flow Report</Text>
        <Text style={styles.subtitle}>Relatório Técnico de Medição de Vazão de Ar</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Identificação e Dimensões</Text>
        <View style={styles.row}>
          <Text style={styles.label}>Equipamento (Tag):</Text>
          <Text style={styles.value}>{equipmentTag || 'N/A'}</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>Data da Medição:</Text>
          <Text style={styles.value}>{new Date().toLocaleString()}</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>Largura:</Text>
          <Text style={styles.value}>{width} cm</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>Altura:</Text>
          <Text style={styles.value}>{height} cm</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>Área Calculada:</Text>
          <Text style={styles.value}>{results.area.toFixed(3)} m²</Text>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Resultados da Medição</Text>
        <View style={styles.row}>
          <Text style={styles.label}>Velocidade Média:</Text>
          <Text style={styles.value}>{results.averageVelocity.toFixed(2)} m/s</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>Vazão (m³/s):</Text>
          <Text style={styles.value}>{results.flowM3s.toFixed(2)} m³/s</Text>
        </View>
        <View style={styles.row}>
          <Text style={[styles.label, { fontSize: 14 }]}>Vazão Total:</Text>
          <Text style={[styles.value, { fontSize: 14, fontWeight: 'bold' }]}>
            {results.flowM3h.toLocaleString('pt-BR', { maximumFractionDigits: 0 })} m³/h
          </Text>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Pontos de Velocidade</Text>
        <View style={styles.grid}>
          {velocities.map((v, i) => (
            <View key={v.id} style={styles.gridItem}>
              <Text style={styles.gridLabel}>Ponto {i + 1}</Text>
              <Text style={styles.gridValue}>{v.value} m/s</Text>
            </View>
          ))}
        </View>
      </View>

      <Text style={styles.footer}>
        © 2026 Marciano Matias - HVAC Engineering | ISO 9001 Compliant | Air Balance Standard
      </Text>
    </Page>
  </Document>
);
