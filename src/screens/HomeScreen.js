import { useEffect, useState } from 'react';
import { View, Text, TextInput, Button, Alert, StyleSheet } from 'react-native';
import {
  createProduct,
  getProducts,
  deleteProduct,
  updateProduct,
} from '../firebase/productService';
import ScreenFormContainer from '../components/ScreenFormContainer';
import {
  formatPriceInput,
  formatPriceForDisplay,
  parsePriceInput,
} from '../utils/formatters';

export default function HomeScreen({ navigation, route }) {
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [barcode, setBarcode] = useState('');
  const [products, setProducts] = useState([]);
  const [editingProductId, setEditingProductId] = useState(null);

  async function loadProducts() {
    try {
      const productList = await getProducts();
      setProducts(productList);
    } catch (error) {
      console.error(error);
      Alert.alert('Erro', 'Não foi possível carregar os produtos.');
    }
  }

  useEffect(() => {
    loadProducts();
  }, []);

  useEffect(() => {
    if (route.params?.scannedBarcode) {
      setBarcode(String(route.params.scannedBarcode));
    }
  }, [route.params?.scannedBarcode]);

  useEffect(() => {
    const draft = route.params?.draftProduct;

    if (!draft) {
      return;
    }

    setName(draft.name || '');
    setPrice(draft.price || '');
    setBarcode(draft.barcode || '');
    setEditingProductId(draft.editingProductId || null);
  }, [route.params?.draftProduct]);

  function clearForm() {
    setName('');
    setPrice('');
    setBarcode('');
    setEditingProductId(null);
  }

  function handlePriceChange(value) {
    setPrice(formatPriceInput(value));
  }

  async function handleSaveProduct() {
    if (!name.trim() || !price.trim()) {
      Alert.alert('Atenção', 'Preencha nome e preço do produto.');
      return;
    }

    const parsedPrice = parsePriceInput(price);

    if (!parsedPrice) {
      Alert.alert('Atenção', 'Informe um preço válido.');
      return;
    }

    const productData = {
      name: name.trim(),
      price: price.trim(),
      priceValue: parsedPrice,
      barcode: barcode ? String(barcode).trim() : '',
    };

    try {
      if (editingProductId) {
        await updateProduct(editingProductId, productData);
        Alert.alert('Sucesso', 'Produto atualizado com sucesso!');
      } else {
        await createProduct(productData);
        Alert.alert('Sucesso', 'Produto cadastrado com sucesso!');
      }

      clearForm();
      await loadProducts();
    } catch (error) {
      console.error(error);
      Alert.alert('Erro', 'Não foi possível salvar o produto.');
    }
  }

  function handleEditProduct(product) {
    setName(product.name || '');
    setPrice(formatPriceInput(product.price || product.priceValue || ''));
    setBarcode(product.barcode || '');
    setEditingProductId(product.id);
  }

  function handleCancelEdit() {
    clearForm();
  }

  async function handleDeleteProduct(productId) {
    Alert.alert('Confirmação', 'Tem certeza que deseja excluir este produto?', [
      {
        text: 'Cancelar',
        style: 'cancel',
      },
      {
        text: 'Excluir',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteProduct(productId);

            if (editingProductId === productId) {
              clearForm();
            }

            Alert.alert('Sucesso', 'Produto excluído com sucesso!');
            await loadProducts();
          } catch (error) {
            console.error(error);
            Alert.alert('Erro', 'Não foi possível excluir o produto.');
          }
        },
      },
    ]);
  }

  function handleOpenScanner() {
    navigation.navigate('BarcodeScanner', {
      draftProduct: {
        name,
        price,
        barcode,
        editingProductId,
      },
    });
  }

  return (
    <ScreenFormContainer contentContainerStyle={styles.container}>
      <Text style={styles.title}>Bem-vindo!</Text>

      <View style={styles.sectionSpacing}>
        <Button title="Ler código de barras" onPress={handleOpenScanner} />
      </View>

      <TextInput
        placeholder="Nome do produto"
        value={name}
        onChangeText={setName}
        style={styles.input}
      />

      <TextInput
        placeholder="Preço"
        value={price}
        onChangeText={handlePriceChange}
        keyboardType="number-pad"
        style={styles.input}
      />

      <TextInput
        placeholder="Código de barras"
        value={barcode}
        onChangeText={setBarcode}
        style={styles.input}
      />

      <Button
        title={editingProductId ? 'Atualizar produto' : 'Cadastrar produto'}
        onPress={handleSaveProduct}
      />

      {editingProductId && (
        <View style={styles.cancelEditSpacing}>
          <Button title="Cancelar edição" onPress={handleCancelEdit} />
        </View>
      )}

      <Text style={styles.listTitle}>Produtos cadastrados</Text>

      {products.length === 0 ? (
        <Text>Nenhum produto cadastrado.</Text>
      ) : (
        products.map((item) => (
          <View key={item.id} style={styles.productCard}>
            <Text>Nome: {item.name}</Text>
            <Text>
              Preço:{' '}
              {formatPriceForDisplay(item.priceValue ? item.priceValue : item.price)}
            </Text>
            <Text>Código de barras: {item.barcode || 'Não informado'}</Text>

            <View style={styles.actionSpacing}>
              <Button title="Editar" onPress={() => handleEditProduct(item)} />
            </View>

            <View style={styles.actionSpacing}>
              <Button title="Excluir" onPress={() => handleDeleteProduct(item.id)} />
            </View>
          </View>
        ))
      )}

      <View style={styles.logoutSpacing}>
        <Button title="Sair" onPress={() => navigation.navigate('Login')} />
      </View>
    </ScreenFormContainer>
    );
}

const styles = StyleSheet.create({
  container: {
    paddingTop: 24,
  },
  title: {
    fontSize: 24,
    marginBottom: 20,
  },
  sectionSpacing: {
    marginBottom: 20,
  },
  input: {
    borderWidth: 1,
    marginBottom: 10,
    padding: 10,
    borderRadius: 5,
  },
  cancelEditSpacing: {
    marginTop: 10,
  },
  listTitle: {
    fontSize: 20,
    marginTop: 30,
    marginBottom: 10,
  },
  productCard: {
    borderWidth: 1,
    borderRadius: 5,
    padding: 10,
    marginBottom: 10,
  },
  actionSpacing: {
    marginTop: 10,
  },
  logoutSpacing: {
    marginTop: 20,
  },
});